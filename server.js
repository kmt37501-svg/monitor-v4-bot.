const express = require('express');
const app = express();
const http = require('http').createServer(app);

// استدعاء مكتبة Socket.io وتفعيل الـ CORS لتسمح للتطبيق بالاتصال
const io = require('socket.io')(http, {
  cors: {
    origin: "*", // السماح بالاتصال من أي مكان (تطبيق الأندرويد)
    methods: ["GET", "POST"]
  }
});

// صفحة ترحيبية بسيطة تظهر عند فتح رابط السيرفر بالمتصفح لتتأكد أنه شغال
app.get('/', (req, res) => {
  res.send('<h1>سيرفر تطبيق التواصل شغال 24 ساعة بنجاح!</h1>');
});

// عندما يتصل مستخدم جديد (سواء شات أو صوت)
io.on('connection', (socket) => {
  console.log('مستخدم جديد اتصل الآن، معرف الاتصال: ' + socket.id);

  // 1. استقبال رسائل الشات وإرسالها فوراً للبقية
  socket.on('send_message', (data) => {
    // broadcast تعني إرسال الرسالة لكل المتصلين ما عدا الشخص الذي أرسلها
    socket.broadcast.emit('receive_message', data);
  });

  // 2. تمرير بيانات الصوت والفيديو (WebRTC Signaling)
  socket.on('voice_signal', (data) => {
    // تمرير نغمة الاتصال وبيانات الصوت بين الهواتف مباشرة
    socket.broadcast.emit('voice_signal', data);
  });

  // عند خروج المستخدم أو قطع الاتصال
  socket.on('disconnect', () => {
    console.log('مستخدم قطع الاتصال: ' + socket.id);
  });
});

// تحديد المنفذ تلقائياً حسب المنصة السحابية (مثل Render) أو استخدام منفذ 3000 للتجربة
const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
  console.log(`السيرفر يعمل الآن على المنفذ: ${PORT}`);
});
