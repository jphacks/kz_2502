var express = require('express');
var router = express.Router();

const sqlite3 = require('sqlite3');

const db = new sqlite3.Database('mydb2.db');/*アカウント管理用のデータベース*/
const CDB = new sqlite3.Database('mydb3.db');/*投稿したクイズ解答を管理するデータべーズ*/

const XDB = new sqlite3.Database('mydb4.db');/*ハッカソンでAIとチャットと日記としたデータを管理するデータべース*/

/* GET home page.要改造、ログインなのか新規アカウント作成か */
router.get('/', (req, res, next) =>{
    db.serialize(() =>{
        db.all("select * from mydata",(err,rows) =>{
            if(!err){
                var data ={
                    title:'Hello',/*開発者用にデータが追加されているか確認*/
                    content:rows
                };
                res.render('hello/index',data);/*表示ファイルの読み込み*/
            }

        });
    });
   
});


router.get('/timeout', (req, res) => {/*セッションタイムアウト表示用*/
    res.render('final/back_main');/*セッションタイムアウト表示ファイルの読み込み*/
});




/*ログイン機能の追加P249,P269*/
router.get('/login',(req,res,next) =>{
    var data = {
        title:'ログインしよう',
        content:'名前とパスワードを入力:'
    }
    res.render('final/login',data);/*ログイン機能のファイル呼び出し*/

});
/*送られてきた情報を整理してログインしてもいいか判断する。*/
router.post('/login',(req,res,next) =>{/*p264*/
    const LLnm = req.body.name;/*login.ejsファイルから名前部挿入*/
    
    const LLpsw = req.body.password;/*login.ejsファイルからパスワード部挿入*/

    db.serialize(() => {
        db.all("select name,password from mydata",(err,rows) => {
            if(err){
                console.error("ログイン時のエラー検出1")/*エラー対策、確認用*/
            }
            let responseSent = false; // フラグ変数、このフラグでnameとpasswordをパスできたか調べる
            rows.forEach(row => {
                if ((row.name === LLnm) && (row.password === LLpsw) ){/*nameとpasswordがそれぞれ一致するか確認*/
                    console.log("一致するデータが見つかりました:", row);
                    req.session.name = LLnm; //次の画面でもユーザーネームを使いたいため、nameをセッションに保存(60s)
                    res.redirect('/hello/board2');/*nameとpasswordが一致した後で画面遷移*/
                    responseSent = true; // フラグを立てる

                }
                
            });
            if (!responseSent) {// ループ後に1回だけ実行。フラグが立たなかったということでnameかpasswordがパスできなかったと判断。
                res.render('final/false_login'); /*ログイン失敗画面に遷移,この画面ではアニメーションも付けている。*/
            }
        });

    });
    
});
/*ログイン機能の追加*/





/*アカウント追加画面の表示*/
router.get('/add',(req,res,next) =>{/*アカウント追加*/
    var data = {
        title:'アカウント追加',
        content:'新しいアカウントを入力:'
    }
    res.render('hello/add',data);

});
/*アカウント追加。ここで送られてきたデータをmydb2に挿入する。*/
router.post('/add',(req,res,next) =>{/*p264*/
    const nm = req.body.name;/*以下add.ejsファイルから送られてきたデータを取得*/
    const ml = req.body.mail;
    const ag = req.body.age;

    const psw = req.body.password;/*パスワード部*/

    db.serialize(() => {
        db.run('insert into mydata (name,mail,age,password) values(?,?,?,?)',nm,ml,ag,psw);/*SQL文受け取ったデータをで挿入*/

    });
    res.redirect('/hello/login');/*アカウント作ったからページをログイン画面に遷移*/
});
/*アカウント追加*/




/*掲示板画面を表示*/
router.get('/board', (req, res, next) =>{/**/
    const LLnm = req.session.name; // セッションを用いてアカウントデータベースのnameを取得

    CDB.serialize(() =>{
        CDB.all("select * from mychat",(err,rows) =>{
            if(!err){
                var data ={
                    title:'QuizChat',
                    username:LLnm,
                    content:rows
                };
                res.render('appli/memo',data);
            }

        });
    });
   
});

/*日記の画面を表示ハッカソン*/
router.get('/board2', (req, res, next) =>{/*ログイン機能とやることは同じ*/
    
    XDB.serialize(() =>{
        XDB.all("select * from record",(err,rows1) =>{

            XDB.all("SELECT * FROM chat ORDER BY id DESC LIMIT 1",(err,rows2) =>{

                if(!err){
                var data ={
                    title:'diary',
                    content1:rows1,
                    content2:rows2|| []

                    
                };
                res.render('appli/memo2',data);
            }




            
        });



            
        });
    });
   
});


/*ハッカソンで開発*/
router.post('/board2',(req,res,next) =>{/*p264*/

    if (!req.session.lastActivity) {
        req.session.lastActivity = Date.now(); // 初回アクセス時に記録
    }
  


    const LLnm = req.session.name; // セッションを利用して名前を取得

    const con = req.body.con;/*ユーザー側のコメント挿入*/

    const dipy = req.body.dipy;/*日記をまとめるpythonプログラム起動*/

    

    

    

    if (LLnm == null) { // LLnmはセッションにより1分後にnullになるのでそれでセッションタイムアウトかどうか判別
        res.redirect('/hello/timeout'); // タイムアウトページにリダイレクト
    }
    else {

        if (dipy == 1){
            const { PythonShell } = require('python-shell');//pythonで日記をAIに編集させる。

            
            PythonShell.run('diaryout.py',null,function(err,result){
                if (err) throw err;

                console.log(result);

            });
            



        }
        


        XDB.serialize(() => {
            XDB.run('insert into chat (con) values(?)',con);/*SQLによるクイズの挿入*/

            //python起動
            const { PythonShell } = require('python-shell');

            
            PythonShell.run('diaryin.py',null,function(err,result){
                if (err) throw err;

                console.log(result);

            });



            res.redirect('/hello/board2');
    
        });
    }
    
});

// 日記を書くpythonファイルをボタンより実行





















/*掲示板に書き込みたいデータをmydb3に保存表示*/
router.post('/board',(req,res,next) =>{/*p264*/

    if (!req.session.lastActivity) {
        req.session.lastActivity = Date.now(); // 初回アクセス時に記録
    }
  


    const LLnm = req.session.name; // セッションを利用して名前を取得

    const chat = req.body.chat;/*問題部挿入*/

    const ans = req.body.answer;/*解答部挿入*/

    

    if (LLnm == null) { // LLnmはセッションにより1分後にnullになるのでそれでセッションタイムアウトかどうか判別
        res.redirect('/hello/timeout'); // タイムアウトページにリダイレクト
    }
    else {
        CDB.serialize(() => {
            CDB.run('insert into mychat (name,chat,answer) values(?,?,?)',LLnm,chat,ans);/*SQLによるクイズの挿入*/
            res.redirect('/hello/board');
    
        });
    }
    
});

/*掲示板*/




module.exports = router;
