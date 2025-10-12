var express = require('express');
var router = express.Router();

const sqlite3 = require('sqlite3');

const CDB = new sqlite3.Database('mydb3.db');

/* GET home page. */
router.get('/', function(req, res, next) {
  CDB.serialize(() =>{
    CDB.all("select * from mychat",(err,rows) =>{
        if(!err){
            var data ={
                title:'Chat',
                
                content:rows
            };
            res.render('final/first',data);
        }

    });
});
  
});

module.exports = router;
