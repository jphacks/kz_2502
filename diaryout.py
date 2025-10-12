# 一日の投稿内容を日記としてまとめる
import ollama
import sqlite3
from datetime import date, datetime


dbfile = 'mydb4.db'
con = sqlite3.connect(dbfile)

d = date.today()
d_str = d.strftime("%Y/%m/%d")

cur = con.cursor()
cur.execute("SELECT con FROM chat WHERE day = ?", (d_str,))
ques = cur.fetchall()  # 今日の投稿をまとめて取得
x = '次の「」の中身が今日({})起きた出来事です。一日の日記としてまとめてください。'.format(d_str) #プロンプトを作成
for i in ques:          # 今日の投稿内容をプロンプトにくっつける
    x += '「' + i[0] + '」'

response = ollama.chat(model='gemma3', messages=[ # AIにプロンプトを投げ、応答を取得
    {
        'role': 'user',
        'content': x,
    },
])



cur.execute("INSERT INTO record (day, diary) VALUES (?, ?)", (d_str, response['message']['content'])) # 応答と日付をデータベースに格納

con.commit()

print(response['message']['content'])