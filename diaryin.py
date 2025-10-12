import ollama
import sqlite3
from datetime import date, datetime

dbfile = 'mydb4.db'
con = sqlite3.connect(dbfile)

cur = con.cursor()
cur.execute("""SELECT con FROM chat ORDER BY id DESC LIMIT 1""")
ques = '以下の質問に絵文字を使わず答えてください' + cur.fetchone()[0]  # 最新のconの値（文字列）を取得

response = ollama.chat(model='gemma3', messages=[
    {
        'role': 'user',
        'content': ques,
    },
])

cur.execute("UPDATE chat SET res = ? WHERE res IS NULL", (response['message']['content'],))

d = date.today()
d_str = d.strftime("%Y/%m/%d")
cur.execute("UPDATE chat SET day = ? WHERE day IS NULL", (d_str,))

con.commit()

print(response['message']['content'])