from pyspark.sql import SparkSession
from pyspark.sql.functions import *
from pyspark.sql.functions import countDistinct
import sys
spark = SparkSession.builder.appName("DetectFrauds").getOrCreate()
inp_file = sys.argv[1]
df = spark.read.csv(inp_file, header=False, inferSchema=False).toDF("txn_id","user_id","merchant","amount","city","timestamp","status")
user_txn_counts = df.groupBy("user_id").agg(count("*").alias("total_txns"))
max_txns = user_txn_counts.agg({"total_txns": "max"}).collect()[0][0]
top_users = user_txn_counts.filter(col("total_txns") == max_txns).orderBy("user_id").limit(10)

for row in top_users.select("user_id").collect() :
    print(row["user_id"])

suspicious_df = df.groupBy("user_id").agg(count("*").alias("total_txns"),countDistinct("city").alias("distinct_cities"),sum((col("status") == "FAILED").cast("int")).alias("failed_txns"))
suspicious_users = suspicious_df.filter((col("total_txns") > 5000) | (col("distinct_cities") > 10) | (col("failed_txns") > 50)).orderBy("user_id").limit(10)

for row in suspicious_users.select("user_id").collect() :
    print(row["user_id"])

spark.stop()