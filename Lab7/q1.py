from pyspark.sql import SparkSession
import sys

def get_all_pairs(line) :
    movies = sorted([m.strip() for m in line.split(",")])
    all_pairs = []
    for i in range(len(movies)) :
        for j in range(i+1, len(movies)) :
            all_pairs.append((movies[i],movies[j]))
    return all_pairs


spark = SparkSession.builder.appName("MovieSimilarity").getOrCreate()
sc = spark.sparkContext
input_file = sys.argv[1]
text_file = sc.textFile(input_file)
pairs = text_file.flatMap(get_all_pairs)
pair_counts = pairs.map(lambda pair: (pair, 1)).reduceByKey(lambda a, b: a + b)
top_5 = pair_counts.sortBy(lambda x: (-x[1], x[0][0], x[0][1])).take(5)
for ((m1,m2),count) in top_5 :
    print(f"{m1},{m2},{count}")
spark.stop()