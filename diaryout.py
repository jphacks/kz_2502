import ollama
import sqlite3
from datetime import date, datetime


dbfile = 'mydb4.db'
con = sqlite3.connect(dbfile)

d = date.today()
d_str = d.strftime("%Y/%m/%d")

cur = con.cursor()
cur.execute("SELECT con FROM chat WHERE day = ?", (d_str,))
ques = cur.fetchall()  
x = '次の「」の中身が今日({})起きた出来事です。一日の日記としてまとめてください。'.format(d_str)
for i in ques:
    x += '「' + i[0] + '」'

response = ollama.chat(model='gemma3', messages=[
    {
        'role': 'user',
        'content': x,
    },
])

#cur.execute("UPDATE chat SET res = ? WHERE res IS NULL", (response['message']['content'],))

cur.execute("INSERT INTO record (day, diary) VALUES (?, ?)", (d_str, response['message']['content']))

con.commit()

print(response['message']['content'])