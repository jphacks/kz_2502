const express = require('express');
const router = express.Router();

const ps = require('@prisma/client');
const prisma = new ps.PrismaClient();




/* GET users listing. */
router.get('/find', (req, res, next)=>{
  const name = req.query.name;
  const mail = req.query.mail;
  prisma.user.findMany({
    where: {
      OR:[
        {name:{ contains:name}},
        {mail:{ contains:mail}}
      ]
    }
  }).then(usrs => {
    var data = {
      title: 'User/Find',
      content:usrs
    }
    res.render('users/index',data);
  });
 
});

module.exports = router;
