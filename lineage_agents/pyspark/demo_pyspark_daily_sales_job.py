# demo_pyspark_daily_sales_job.py

# For the demo we don't actually need real PySpark,
# we only simulate that a PySpark job ran and produced a dataset.

# If you later want real Spark, you can uncomment and install pyspark:
# from pyspark.sql import SparkSession

from lineage_agent import send_lineage_event


def run_job():
    # OPTIONAL: this is how a real Spark job might start
    # spark = SparkSession.builder.appName("DailySales").getOrCreate()

    print("[demo_pyspark_job] Simulating PySpark job: Daily Sales aggregation")

    # Here would be your real logic:
    # df = spark.read.csv("raw.sales_transactions")
    # ... transformations ...
    # df.write.parquet("mart.daily_sales")

    # For now, we only send lineage, which is enough for the demo.
    send_lineage_event(
        job_name="pyspark_aggregate_daily_sales",
        inputs=["raw.sales_transactions"],
        outputs=["mart.daily_sales"],
        domain="Sales",
        environment="Prod",   # you can change to Dev/UAT for demo
        technology="PySpark",
    )

    print("[demo_pyspark_job] Done.")


if __name__ == "__main__":
    run_job()
