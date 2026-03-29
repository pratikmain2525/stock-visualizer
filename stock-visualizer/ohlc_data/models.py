from clickhouse_backend import models

class OHLCData(models.ClickhouseModel):
    underlying = models.StringField()
    starttimestamp = models.UInt64Field()
    endtimestamp = models.UInt64Field()
    open_price = models.Float64Field()
    high = models.Float64Field()
    low = models.Float64Field()
    close = models.Float64Field()
    volume = models.UInt64Field()

    class Meta:
        engine = models.MergeTree(order_by=['starttimestamp', 'underlying'])