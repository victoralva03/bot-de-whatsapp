const express = require('express');
const axios = require('./gitignore/node_modules/axios/index.d.cts');
require('dotenv').config();

const app = express();
app.use(express.json());

const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

// ─────────────────────────────────────────
// DATOS DEL RESTAURANTE
// ─────────────────────────────────────────
const RESTAURANT = {
  name: "CHOMPIBURGUER",
  horario: "Lunes a Sábado 12pm - 10pm\nDomingos 12pm - 6pm",
  direccion: "Av. Larco 345, Miraflores, Lima",
  telefono: "+51 987 654 321",
};

// ─────────────────────────────────────────
// FUNCIÓN PARA ENVIAR MENSAJES
// ─────────────────────────────────────────
async function sendMessage(to, text) {
  await axios.post(
    `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to: to,
      type: "text",
      text: { body: text },
    },
    {
      headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}` },
    }
  );
}

// ─────────────────────────────────────────
// LÓGICA DEL BOT
// ─────────────────────────────────────────
async function handleMessage(from, text) {
  const msg = text.toLowerCase().trim();

  if (msg === "hola" || msg === "inicio" || msg === "menu" || msg === "menú") {
    await sendMessage(from,
      `👋 Bienvenido a *${RESTAURANT.name}*!\n\n` +
      `¿En qué te puedo ayudar?\n\n` +
      `1️⃣ Ver la carta\n` +
      `2️⃣ Horarios de atención\n` +
      `3️⃣ Ubicación y contacto\n` +
      `4️⃣ Hablar con un asesor\n\n` +
      `_Responde con el número de tu opción_`
    );
  } else if (msg === "1") {
    await sendMessage(from,
      `🍽️ *NUESTRA CARTA*\n\n` +
      `*🥘 Fondos*\n` +
      `• Lomo Saltado - S/25\n` +
      `• Ají de Gallina - S/22\n` +
      `• Seco de Res - S/24\n\n` +
      `*🍗 Entradas*\n` +
      `• Causa Rellena - S/15\n` +
      `• Ceviche Personal - S/20\n\n` +
      `*🥤 Bebidas*\n` +
      `• Chicha Morada - S/8\n` +
      `• Inka Cola - S/5\n\n` +
      `Para hacer un pedido responde *4*`
    );
  } else if (msg === "2") {
    await sendMessage(from,
      `⏰ *Horarios de atención*\n\n${RESTAURANT.horario}`
    );
  } else if (msg === "3") {
    await sendMessage(from,
      `📍 *Ubicación*\n\n${RESTAURANT.direccion}\n📞 ${RESTAURANT.telefono}`
    );
  } else if (msg === "4") {
    await sendMessage(from,
      `👨‍💼 En breve un asesor te atenderá.\n⏳ Tiempo estimado: 2-5 minutos`
    );
  } else {
    await sendMessage(from,
      `No entendí tu mensaje 😅\n\nEscribe *hola* para ver el menú`
    );
  }
}

// ─────────────────────────────────────────
// WEBHOOK — VERIFICACIÓN
// ─────────────────────────────────────────
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// ─────────────────────────────────────────
// WEBHOOK — RECIBIR MENSAJES
// ─────────────────────────────────────────
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.object === 'whatsapp_business_account') {
    const entry = body.entry?.[0];
    const change = entry?.changes?.[0];
    const message = change?.value?.messages?.[0];

    if (message && message.type === 'text') {
      const from = message.from;
      const text = message.text.body;
      await handleMessage(from, text);
    }
  }

  res.sendStatus(200);
});

// ─────────────────────────────────────────
// SERVIDOR
// ─────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Bot corriendo en puerto ${PORT}`);
});