from tabulate import tabulate
import psycopg2 as pg
from psycopg2 import sql
from parse import *

class PGShell:
    def __init__(self, hostname, port, database, username, password) -> None:
        self.hostname = hostname
        self.port = port
        self.database = database
        self.username = username
        self.password = password
        self.conn, self.cursor = self.connectDB()
                  
    def __del__(self) -> None:
        if self.cursor:
            self.cursor.close()
        if self.conn:
            self.conn.close()
            
    def connectDB(self):
        """
        Establish a connection to PostgreSQL and return
        (connection, cursor).
        """
        try:
            # TODO: Create database connection (conn) and cursor
            conn = pg.connect(host = self.hostname, port = self.port, database = self.database, user = self.username, password = self.password)
            cursor = conn.cursor()
            
            return conn, cursor
        except Exception as e:
            print(e)
    
    def loadSchema(self, filename):
        """
        Load SQL schema from a file.
        """
        try:
            # TODO: Read file and execute SQL
            with open(filename, 'r') as f :
                self.cursor.execute(f.read())
            self.conn.commit
        except Exception as e:
            self.conn.rollback()
            print(e)

    def getTables(self):
        try:
            # TODO: List of (non-system) tables from the PostgreSQL information schema
            self.cursor.execute("""select table_name from information_schema.tables where table_schema = 'public' order by  table_name""")
            result = [[row[0]] for row in self.cursor.fetchall()]
            print(tabulate(result, headers=["tables"], tablefmt="grid"))
        except Exception as e:
            self.conn.rollback()
            print(e)

    def printForeignKeys(self):
        try:
           #TODO: List all foreign key dependencies Outputs pairs (r, s) where r references s
            sql_query = '''
                            select distinct
                                tc.table_name  as referencing_table,   
                                ccu.table_name as referenced_table     
                            from information_schema.table_constraints tc
                            join information_schema.key_column_usage kcu
                            on tc.constraint_name = kcu.constraint_name
                            and tc.constraint_schema = kcu.constraint_schema
                            join information_schema.referential_constraints rc
                            on tc.constraint_name = rc.constraint_name
                            and tc.constraint_schema = rc.constraint_schema
                            join information_schema.constraint_column_usage ccu
                            on rc.unique_constraint_name = ccu.constraint_name
                            and rc.unique_constraint_schema = ccu.constraint_schema
                            where tc.constraint_type = 'FOREIGN KEY'
                            order by tc.table_name;
                        '''
            self.cursor.execute(sql_query)
            result = [[row[0], row[1]] for row in self.cursor.fetchall()]
            print(tabulate(result, headers=["r", "s"], tablefmt="grid"))
        except Exception as e:
            self.conn.rollback()
            print(e)

    def print_fk_toposort(self):
        try:
            #TODO: Print all tables in topological order using recursive SQL based on foreign key dependencies
            sql_query = '''
                        WITH RECURSIVE
                        deps AS (
                            SELECT DISTINCT
                                tc.table_name  AS r,
                                ccu.table_name AS s
                            FROM information_schema.table_constraints tc
                            JOIN information_schema.referential_constraints rc
                            ON tc.constraint_name = rc.constraint_name
                            AND tc.constraint_schema = rc.constraint_schema
                            JOIN information_schema.constraint_column_usage ccu
                            ON rc.unique_constraint_name = ccu.constraint_name
                            AND rc.unique_constraint_schema = ccu.constraint_schema
                            WHERE tc.constraint_type = 'FOREIGN KEY'
                        ),

                        depths AS (
                            SELECT
                                t.table_name AS relation,
                                0 AS depth
                            FROM information_schema.tables t
                            WHERE t.table_schema = 'public'
                            AND t.table_name NOT IN (SELECT r FROM deps)

                            UNION ALL

                            -- Recursive case: r gets depth(s) + 1
                            SELECT
                                d.r AS relation,
                                depths.depth + 1 AS depth
                            FROM deps d
                            JOIN depths
                            ON d.s = depths.relation
                        ),

                        final_depths AS (
                            SELECT
                                relation,
                                MAX(depth) AS depth
                            FROM depths
                            GROUP BY relation
                        )

                        SELECT
                            relation,
                            depth
                        FROM final_depths
                        ORDER BY depth, relation;

            '''
            self.cursor.execute(sql_query)
            result = [[row[0]] for row in self.cursor.fetchall()]
            print(tabulate(result, headers=["tables"], tablefmt="grid"))
        except Exception as e:
            self.conn.rollback()
            print(e)

dbconn = None

# Command Parsing: DO NOT CHANGE ANYTHING BELOW THIS LINE
def parse_cmd(cmd):
    global dbconn
    cmd = str(cmd)

    if cmd.startswith("\\connect"):
        p = cmd.split()
        dbconn = PGShell(p[1], p[2], p[3], p[4], p[5])

    elif cmd.startswith("\\ddl"):
        dbconn.loadSchema(cmd.split()[1])

    elif cmd == "\\d":
        dbconn.getTables()

    elif cmd == "\\f":
        dbconn.printForeignKeys()

    elif cmd == "\\s":
        dbconn.print_fk_toposort()

    elif cmd == "\\q":
        exit()

    else:
        raise Exception("Invalid Command")


def main():
    while True:
        cmd = input("pgshell# ").strip()
        parse_cmd(cmd)

if __name__ == '__main__':
    main()