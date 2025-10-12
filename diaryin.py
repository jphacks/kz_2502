#AIとの会話の入出力
import ollama
import sqlite3
from datetime import date, datetime

dbfile = 'mydb4.db'
con = sqlite3.connect(dbfile)

cur = con.cursor()
cur.execute("""SELECT con FROM chat ORDER BY id DESC LIMIT 1""") 
ques = '以下の質問に絵文字を使わず答えてください' + cur.fetchone()[0]  # 最新のユーザーの投稿を取得し、プロンプトを作成

response = ollama.chat(model='gemma3', messages=[  # AIにquesを投げ、応答を取得
    {
        'role': 'user',
        'content': ques,
    },
])


cur.execute("UPDATE chat SET res = ? WHERE res IS NULL", (response['message']['content'],)) #AIの応答をデータベースに格納

d = date.today()
d_str = d.strftime("%Y/%m/%d")
cur.execute("UPDATE chat SET day = ? WHERE day IS NULL", (d_str,)) #日付をデータベースに格納

con.commit()

print(response['message']['content'])