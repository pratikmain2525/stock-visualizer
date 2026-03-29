import time
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db import connection
from django.http import JsonResponse

# class OHLCListView(APIView):
#     def get(self, request):
#         underlying = request.GET.get("underlying", "NIFTY")
#         interval_min = int(request.GET.get("interval_min", 1))

#         # pagination cursor (IMPORTANT for scroll)
#         from_ts = request.GET.get("from_ts")  # for left scroll
#         to_ts = request.GET.get("to_ts")      # for right scroll

#         limit = int(request.GET.get("limit", 200))

#         # default: last 1 day
#         now = int(time.time() * 1000)
#         one_day_ms = 24 * 60 * 60 * 1000

#         if not from_ts and not to_ts:
#             end_ts = now
#             start_ts = now - one_day_ms
#         else:
#             start_ts = int(from_ts) if from_ts else 0
#             end_ts = int(to_ts) if to_ts else now

#         query = f"""
#         SELECT 
#             underlying,
#             toUnixTimestamp64Milli(toDateTime64(bucket, 3)) as timestamp,
#             -- Use 'ohlc_data.open' to clarify we want the column, not the alias
#             argMin(ohlc_data.open, starttimestamp) as open_price,
#             max(high) as high_price,
#             min(low) as low_price,
#             argMax(ohlc_data.close, endtimestamp) as close_price,
#             sum(volume) as total_volume
#         FROM
#         (
#             SELECT *,
#                 toStartOfInterval(
#                     toDateTime64(starttimestamp / 1000, 3),
#                     INTERVAL {interval_min} MINUTE
#                 ) as bucket
#             FROM ohlc_data
#             WHERE underlying = '{underlying}'
#             AND starttimestamp >= {start_ts}
#             AND endtimestamp <= {end_ts}
#         ) AS ohlc_data  -- Give the subquery a name to reference its columns
#         GROUP BY underlying, bucket
#         ORDER BY bucket ASC
#         LIMIT {limit}
#         """

#         with connection.cursor() as cursor:
#             cursor.execute(query)
#             columns = [col[0] for col in cursor.description]
#             data = [dict(zip(columns, row)) for row in cursor.fetchall()]

#         return Response({
#             "data": data,
#             "next_from_ts": data[0]["timestamp"] if data else None,
#             "next_to_ts": data[-1]["timestamp"] if data else None
#         }) 

class OHLCListView(APIView):

    def get(self, request):
        instrument = request.GET.get("instrument", "NIFTY")
        interval = int(request.GET.get("interval", 1))
        limit = int(request.GET.get("limit", 500))

        interval_ms = interval * 60 * 1000

        query = f"""
        SELECT
            bucket,
            argMin(open_price, starttimestamp) AS open,
            max(high) AS high,
            min(low) AS low,
            argMax(close, starttimestamp) AS close,
            sum(volume) AS volume
        FROM
        (
            SELECT
                intDiv(starttimestamp, {interval_ms}) * {interval_ms} AS bucket,
                open_price,
                high,
                low,
                close,
                volume,
                starttimestamp
            FROM default.ohlc_data
            WHERE underlying = '{instrument}'
            ORDER BY starttimestamp DESC
            LIMIT {limit * interval}   -- 🔥 important
        )
        GROUP BY bucket
        ORDER BY bucket ASC
        LIMIT {limit}
        """

        with connection.cursor() as cursor:
            cursor.execute(query)
            rows = cursor.fetchall()

        data = [
            {
                "timestamp": row[0],
                "open": row[1],
                "high": row[2],
                "low": row[3],
                "close": row[4],
                "volume": row[5],
            }
            for row in rows
        ]

        return Response(data)

class ScreenerView(APIView):
    def get(self, request):
        try:
            start_ts = int(request.GET.get('start_ts'))
            end_ts = int(request.GET.get('end_ts'))
        except:
            return Response({"error": "start_ts and end_ts required"}, status=400)

        change_gt = float(request.GET.get('change_gt', -100))
        end_price_gt = float(request.GET.get('end_price_gt', 0))
        total_vol_gt = int(request.GET.get('total_vol_gt', 0))

        query = """
        SELECT 
            underlying,

            argMin(close, starttimestamp) as start_price,
            argMax(close, starttimestamp) as end_price,   -- 🔥 FIX (use same column)

            (argMax(close, starttimestamp) - argMin(close, starttimestamp)) 
                / NULLIF(argMin(close, starttimestamp), 0) * 100 as change_pct,

            max(high) as highest_price,
            min(low) as lowest_price,
            sum(volume) as total_volume,
            avg(volume) as avg_volume

        FROM default.ohlc_data   -- 🔥 FIX (correct table)

        WHERE starttimestamp >= %s 
        AND starttimestamp <= %s   -- 🔥 FIX (correct filter)

        GROUP BY underlying

        HAVING 
            argMax(close, starttimestamp) > %s   -- 🔥 FIX (no alias)
            AND (
                (argMax(close, starttimestamp) - argMin(close, starttimestamp)) 
                / NULLIF(argMin(close, starttimestamp), 0) * 100
            ) > %s                                -- 🔥 FIX (no alias)
            AND sum(volume) > %s                  -- 🔥 FIX (no alias)
        """

        with connection.cursor() as cursor:
            cursor.execute(query, [
                start_ts,
                end_ts,
                end_price_gt,
                change_gt,
                total_vol_gt
            ])

            columns = [col[0] for col in cursor.description]
            data = [dict(zip(columns, row)) for row in cursor.fetchall()]

        return Response(data)