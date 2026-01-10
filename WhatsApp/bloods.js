/*  

  Made By Bloods
  Base : Bloods
  WhatsApp : wa.me/6283829814737
  Telegram : t.me/ilenwy
  Youtube : @Bloods

  Channel : https://whatsapp.com/channel/0029VaGdzBSGZNCmoTgN2K0u

  Copy Code?, Recode?, Rename?, Reupload?, Reseller? Taruh Credit Ya :D

  Mohon Untuk Tidak Menghapus Watermark Di Dalam Kode Ini

*/

// Import Module
import "./bld.js";
import "./database/Menu/BloodsMenu.js";

import fs from "fs";
import axios from "axios";
import dns from "node:dns";
import https from "node:https";
import sharp from "sharp";
import {
  downloadContentFromMessage,
  jidNormalizedUser,
  getContentType,
} from "@whiskeysockets/baileys";
import path from "path";

// Scrape
import Ai4Chat from "./scrape/Ai4Chat.js";

// Track Messages
const processedMessages = new Set();
const groupMetadataCache = new Map();
const httpsAgent = new https.Agent({
  keepAlive: true,
  lookup: (hostname, options, callback) =>
    dns.lookup(hostname, { ...options, family: 4 }, callback),
});

const stickerSize = 512;
const makeSticker = async (imageBuffer) =>
  sharp(imageBuffer)
    .resize(stickerSize, stickerSize, { fit: "cover", position: "centre" })
    .webp()
    .toBuffer();

// Export Handler
export default async (bloods, m, meta) => {
  const { body, mediaType, sender, pushname } = meta;
  const msg = m.messages[0];
  if (!msg.message) return;

  // Jangan Balas Pesan Sendiri (Bot)
  if (msg.key.fromMe) return;

  // Anti Double
  if (processedMessages.has(msg.key.id)) return;
  processedMessages.add(msg.key.id);
  setTimeout(() => processedMessages.delete(msg.key.id), 30000);

  // Default Quoted Bloods
  const pplu = fs.readFileSync(globalThis.MenuImage); // Ganti Sesuai Keinginan
  const len = {
    key: {
      participant: `0@s.whatsapp.net`,
      ...(msg.chat ? { remoteJid: `status@broadcast` } : {}),
    },
    message: {
      contactMessage: {
        displayName: `${pushname}`,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:XL;Bloods,;;;\nFN: Bloods V2.2\nitem1.TEL;waid=${
          sender.split("@")[0]
        }:+${sender.split("@")[0]}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`,
        jpegThumbnail: pplu,
        thumbnail: pplu,
        sendEphemeral: true,
      },
    },
  };

  // Multi Prefix + Tanpa Prefix
  let usedPrefix = null;
  for (const pre of globalThis.prefix) {
    if (body.startsWith(pre)) {
      usedPrefix = pre;
      break;
    }
  }
  if (!usedPrefix && !globalThis.noprefix) return;

  const args = usedPrefix
    ? body.slice(usedPrefix.length).trim().split(" ")
    : body.trim().split(" ");

  const command = args.shift().toLowerCase();
  const q = args.join(" ");

  // Custom Reply
  const bloodsreply = (teks) =>
    bloods.sendMessage(sender, { text: teks }, { quoted: len });
  const reactWait = () =>
    bloods.sendMessage(sender, { react: { text: "⏳", key: msg.key } });
  const reactSuccess = () =>
    bloods.sendMessage(sender, { react: { text: "✅", key: msg.key } });
  const reactError = () =>
    bloods.sendMessage(sender, { react: { text: "❌", key: msg.key } });

  // Gambar Menu
  const MenuImage = fs.readFileSync(globalThis.MenuImage);

  // Deteksi Grup & Admin
  const isGroup = sender.endsWith("@g.us");
  let isAdmin = false;
  let isBotAdmin = false;

  if (isGroup) {
    let metadata = groupMetadataCache.get(sender);
    if (!metadata) {
      try {
        metadata = await bloods.groupMetadata(sender);
        groupMetadataCache.set(sender, metadata);
      } catch (e) {
        console.error("Gagal mengambil metadata grup:", e);
      }
    }

    if (metadata) {
      const participants = metadata.participants;

      const userParticipant = participants.find(
        (p) => p.id === msg.key.participant
      );
      if (userParticipant) {
        isAdmin =
          userParticipant.admin === "admin" ||
          userParticipant.admin === "superadmin";
      }

      const botJid = jidNormalizedUser(bloods.user.id);
      const botParticipant = participants.find((p) => p.id === botJid);

      if (botParticipant) {
        isBotAdmin =
          botParticipant.admin === "admin" ||
          botParticipant.admin === "superadmin";
      } else {
        try {
          await bloods.groupUpdateSubject(sender, metadata.subject);
          isBotAdmin = true;
        } catch (e) {
          isBotAdmin = false;
        }
      }
    }
  }

  // Premium
  const premiumPath = path.join(
    process.cwd(),
    "WhatsApp",
    "database",
    "premium.json"
  );
  const premiumUsers = JSON.parse(fs.readFileSync(premiumPath, "utf8") || "[]");
  const isPremium = premiumUsers.includes(sender);

  const CreatorPath = path.join(
    process.cwd(),
    "WhatsApp",
    "database",
    "creator.json"
  );
  const isCreatorArray = JSON.parse(
    fs.readFileSync(CreatorPath, "utf8") || "[]"
  );
  const isBloods = isCreatorArray.includes(sender);
  // Command Yang Diperbolehkan User Free
  const allowedPrivateCommands = [
    "menu",
    "allmenu",
    "aimenu",
    "downmenu",
    "downloadmenu",
    "toolsmenu",
    "ai",
    "tiktok",
    "admin",
    "group",
    "private",
    "panel",
    "tt",
    "ttdl",
    "brat",
    "generate",
    "ig",
    "upload",
    "hd",
    "sticker",
    "stiker",
  ];

  if (
    !isGroup &&
    !isPremium &&
    !isBloods &&
    !allowedPrivateCommands.includes(command)
  ) {
    return bloodsreply(
      "⚠️ *Kamu Bukan User Premium!*\n\nKamu Hanya Bisa Menggunakan Fitur *Menu* Di Private Chat"
    );
  }

  switch (command) {
    case "menu":
      {
        await bloods.sendMessage(
          sender,
          {
            image: MenuImage,
            caption: globalThis.bloodsmenu,
            mentions: [sender],
          },
          { quoted: len }
        );
      }
      break;
    case "allmenu":
      {
        await bloods.sendMessage(
          sender,
          {
            image: MenuImage,
            caption: globalThis.allmenu,
            mentions: [sender],
          },
          { quoted: len }
        );
      }
      break;

    case "admin":
      {
        if (!isAdmin) return bloodsreply(globalThis.mess.admin);
        bloodsreply("🎁 *Kamu Adalah Admin*");
      }
      break;

    case "group":
      {
        if (!isGroup) return bloodsreply(globalThis.mess.group);
        bloodsreply("🎁 *Kamu Sedang Berada Di Dalam Grup*");
      }
      break;

    case "private":
      {
        if (isGroup) return bloodsreply(globalThis.mess.private);
        bloodsreply("🎁 *Kamu Sedang Berada Di Dalam Private Chat*");
      }
      break;

    // AI Menu =========================

    case "aimenu":
      {
        bloodsreply(globalThis.aimenu);
      }
      break;

    case "ai":
      {
        if (!q) return bloodsreply("☘️ *Contoh:* Ai Apa itu JavaScript?");
        await reactWait();
        try {
          const lenai = await Ai4Chat(q);
          await bloodsreply(`*Bloods AI*\n\n${lenai}`);
          await reactSuccess();
        } catch (error) {
          console.error("Error:", error);
          await reactError();
          bloodsreply(globalThis.mess.error);
        }
      }
      break;

    // Download Menu =========================

    case "downmenu":
    case "downloadmenu":
      {
        bloodsreply(globalThis.downmenu);
      }
      break;
    case "toolsmenu":
      {
        bloodsreply(globalThis.toolsmenu);
      }
      break;


    case "tt":
    case "ttdl":
    case "tiktok":
      {
        if (!q) return bloodsreply("⚠ *Mana Link Tiktoknya?*");
        if (!q.includes("tiktok.com"))
          return bloodsreply("❌ *Link yang Anda berikan bukan link TikTok.*");

        await reactWait();

        try {
          const encodedUrl = encodeURIComponent(q.trim());
          const apiUrl = `https://api.fromscratch.web.id/v1/api/down/tiktok?url=${encodedUrl}`;

          const { data: response } = await axios.get(apiUrl);

          if (response.status !== 200 || !response.data?.no_watermark) {
            console.error("API TikTok Error Response:", response);
            await reactError();
            return bloodsreply(
              `❌ *Gagal mengunduh video TikTok:*\nStatus: ${
                response.message || "Data tidak ditemukan"
              }`
            );
          }

          const videoUrl = response.data.no_watermark;

          await bloods.sendMessage(
            sender,
            {
              video: { url: videoUrl },
              caption: `*🎁 Bloods Tiktok Downloader*\n*[+] Powered by api.fromscratch.web.id*`,
            },
            { quoted: len }
          ); //
          await reactSuccess();
        } catch (error) {
          console.error("Error TikTok DL via API:", error.message);
          await reactError();
          bloodsreply(
            `❌ *Gagal mengunduh video TikTok. Coba Link Lain.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;
    case "ig":
      {
        if (!q) return bloodsreply("⚠ *Mana Link Instagramnya?*");
        if (!q.includes("instagram.com"))
          return bloodsreply("❌ *Link yang Anda berikan bukan link Instagram.*");

        await reactWait();

        try {
          const encodedUrl = encodeURIComponent(q.trim());
          const apiUrl = `https://api.nekolabs.web.id/downloader/instagram?url=${encodedUrl}`;

          const { data: response } = await axios.get(apiUrl, { timeout: 20000 });
          const mediaList =
            response?.result?.downloadUrl || response?.result?.url || [];
          const mediaUrls = Array.isArray(mediaList) ? mediaList : [mediaList];
          const cleanUrls = [...new Set(mediaUrls.filter(Boolean))];

          if (!response?.success || cleanUrls.length === 0) {
            console.error("API Instagram Error Response:", response);
            await reactError();
            return bloodsreply(
              `❌ *Gagal mengunduh media Instagram:*\nStatus: ${
                response?.message || "Data tidak ditemukan"
              }`
            );
          }

          const isReel = /\/reel\//i.test(q);
          const isPost = /\/p\//i.test(q);
          let sentCount = 0;

          for (const itemUrl of cleanUrls) {
            const isVideo =
              (isReel ? true : isPost ? false : undefined) ??
              response?.result?.metadata?.isVideo ??
              /\.mp4(\?|$)/i.test(itemUrl);

            if (isVideo) {
              await bloods.sendMessage(
                sender,
                { video: { url: itemUrl } },
                { quoted: len }
              );
              sentCount += 1;
              continue;
            }

            try {
              const { data: imageBuffer } = await axios.get(itemUrl, {
                headers: {
                  "User-Agent": "TelegramBot (like TwitterBot)",
                  Referer: "https://www.instagram.com/",
                  Accept: "*/*",
                },
                responseType: "arraybuffer",
                timeout: 60000,
                maxBodyLength: Infinity,
                maxContentLength: Infinity,
              });

              await bloods.sendMessage(
                sender,
                { image: imageBuffer },
                { quoted: len }
              );
              sentCount += 1;
            } catch (innerError) {
              console.error("Error Instagram media fetch:", innerError.message);
              try {
                const { data: imageBuffer } = await axios.get(itemUrl, {
                  headers: {
                    "User-Agent": "TelegramBot (like TwitterBot)",
                    Referer: "https://www.instagram.com/",
                    Accept: "*/*",
                  },
                  responseType: "arraybuffer",
                  timeout: 60000,
                  httpsAgent,
                  maxBodyLength: Infinity,
                  maxContentLength: Infinity,
                });

                await bloods.sendMessage(
                  sender,
                  { image: imageBuffer },
                  { quoted: len }
                );
                sentCount += 1;
              } catch (axiosError) {
                console.error(
                  "Error Instagram media fetch axios:",
                  axiosError.message
                );
                try {
                  await bloods.sendMessage(
                    sender,
                    { image: { url: itemUrl } },
                    { quoted: len }
                  );
                  sentCount += 1;
                } catch (sendError) {
                  console.error(
                    "Error Instagram media send fallback:",
                    sendError.message
                  );
                }
              }
            }
          }

          if (sentCount === 0) {
            await reactError();
            return bloodsreply(
              "❌ *Gagal mengunduh media Instagram. Coba Link Lain.*"
            );
          }

          await reactSuccess();
        } catch (error) {
          console.error("Error Instagram DL via API:", error.message);
          await reactError();
          bloodsreply(
            `❌ *Gagal mengunduh media Instagram. Coba Link Lain.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;
    case "upload":
      {
        await reactWait();

        try {
          const quotedMessage =
            msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
          const targetMessage = quotedMessage || msg.message;
          const targetType = getContentType(targetMessage);
          const mediaTypeMap = {
            imageMessage: "image",
            videoMessage: "video",
            documentMessage: "document",
            audioMessage: "audio",
          };
          const mediaType = mediaTypeMap[targetType];
          const mediaMessage = mediaType ? targetMessage[targetType] : null;

          if (!mediaMessage || !mediaType) {
            await reactError();
            return bloodsreply(
              "⚠ *Kirim atau reply gambar/file dengan caption .upload [nama]*"
            );
          }

          const stream = await downloadContentFromMessage(
            mediaMessage,
            mediaType
          );
          let buffer = Buffer.from([]);
          for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
          }

          const rawName = q?.trim();
          const mimeType = mediaMessage.mimetype || "application/octet-stream";
          const extMap = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp",
            "video/mp4": "mp4",
            "audio/mpeg": "mp3",
            "audio/ogg": "ogg",
            "application/pdf": "pdf",
          };
          let filename = rawName || mediaMessage.fileName || "upload";
          if (!/\.[a-z0-9]+$/i.test(filename)) {
            const ext = extMap[mimeType];
            if (ext) filename = `${filename}.${ext}`;
          }

          const form = new FormData();
          if (rawName) form.append("filename", rawName);
          const fileBlob = new Blob([buffer], { type: mimeType });
          form.append("file", fileBlob, filename);

          const res = await fetch(
            "https://api.nekolabs.web.id/tools/uploader/alibaba",
            {
              method: "POST",
              body: form,
            }
          );
          const result = await res.json();

          if (!res.ok || !result?.success || !result?.result) {
            console.error("API CDN Alibaba Error Response:", result);
            await reactError();
            return bloodsreply(
              `❌ *Gagal upload ke CDN Alibaba:*\nStatus: ${
                result?.message || "Data tidak ditemukan"
              }`
            );
          }

          await bloodsreply(`✅ *Upload berhasil!*\n${result.result}`);
          await reactSuccess();
        } catch (error) {
          console.error("Error CDN Alibaba:", error.message);
          await reactError();
          bloodsreply(
            `❌ *Gagal upload ke CDN Alibaba.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;
    case "hd":
      {
        await reactWait();

        try {
          const quotedMessage =
            msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
          const targetMessage = quotedMessage || msg.message;
          const targetType = getContentType(targetMessage);

          if (targetType !== "imageMessage") {
            await reactError();
            return bloodsreply(
              "⚠ *Kirim atau reply gambar dengan caption .hd [scale]*"
            );
          }

          const mediaMessage = targetMessage.imageMessage;
          const stream = await downloadContentFromMessage(
            mediaMessage,
            "image"
          );
          let buffer = Buffer.from([]);
          for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
          }

          let mimeType = mediaMessage.mimetype || "image/jpeg";
          if (mimeType === "image/jpg") {
            mimeType = "image/jpeg";
          }
          if (mimeType !== "image/jpeg") {
            buffer = await sharp(buffer).jpeg({ quality: 90 }).toBuffer();
            mimeType = "image/jpeg";
          }

          const extMap = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp",
          };
          let filename = mediaMessage.fileName || "upload";
          const ext = extMap[mimeType];
          if (ext) {
            if (/\.[a-z0-9]+$/i.test(filename)) {
              filename = filename.replace(/\.[a-z0-9]+$/i, `.${ext}`);
            } else {
              filename = `${filename}.${ext}`;
            }
          }

          const scaleRaw = q?.trim();
          const scale = /^\d+$/.test(scaleRaw) ? Number(scaleRaw) : 4;

          const form = new FormData();
          const fileBlob = new Blob([buffer], { type: mimeType });
          form.append("file", fileBlob, filename);

          const uploadRes = await fetch(
            "https://api.nekolabs.web.id/tools/uploader/alibaba",
            {
              method: "POST",
              body: form,
            }
          );
          const uploadJson = await uploadRes.json();

          if (!uploadRes.ok || !uploadJson?.success || !uploadJson?.result) {
            console.error("API CDN Alibaba Error Response:", uploadJson);
            await reactError();
            return bloodsreply(
              `❌ *Gagal upload ke CDN Alibaba:*\nStatus: ${
                uploadJson?.message || "Data tidak ditemukan"
              }`
            );
          }

          let imageUrl = uploadJson.result;
          if (imageUrl.startsWith("http://")) {
            imageUrl = imageUrl.replace("http://", "https://");
          }
          const upscaleUrl = `https://api.nekolabs.web.id/tools/upscale/supawork?imageUrl=${encodeURIComponent(
            imageUrl
          )}&scale=${scale}`;
          const upRes = await axios.get(upscaleUrl, {
            timeout: 60000,
            validateStatus: () => true,
          });
          const upResponse = upRes.data;

          if (upRes.status !== 200 || !upResponse?.success || !upResponse?.result) {
            console.error("API Upscale Error Response:", upResponse);
            await reactError();
            const statusText =
              upResponse?.message || `HTTP ${upRes.status}` || "Data tidak ditemukan";
            return bloodsreply(
              `❌ *Gagal upscale gambar:*\nStatus: ${statusText}`
            );
          }

          await bloods.sendMessage(
            sender,
            { image: { url: upResponse.result } },
            { quoted: len }
          );
          await reactSuccess();
        } catch (error) {
          console.error("Error HD:", error.message);
          await reactError();
          bloodsreply(
            `❌ *Gagal upscale gambar.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;
    case "sticker":
    case "stiker":
      {
        await reactWait();

        try {
          const quotedMessage =
            msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
          const targetMessage = quotedMessage || msg.message;
          const targetType = getContentType(targetMessage);

          if (targetType !== "imageMessage") {
            await reactError();
            return bloodsreply(
              "⚠ *Kirim atau reply gambar dengan caption .sticker*"
            );
          }

          const mediaMessage = targetMessage.imageMessage;
          const stream = await downloadContentFromMessage(
            mediaMessage,
            "image"
          );
          let buffer = Buffer.from([]);
          for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
          }

          const webpBuffer = await makeSticker(buffer);

          await bloods.sendMessage(
            sender,
            { sticker: webpBuffer },
            { quoted: len }
          );
          await reactSuccess();
        } catch (error) {
          console.error("Error Sticker:", error.message);
          await reactError();
          bloodsreply(
            `❌ *Gagal membuat sticker.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;

    case "brat":
      {
        if (!q) return bloodsreply("⚠ *Masukkan teksnya ya!*");

        await reactWait();

        try {
          const encodedText = encodeURIComponent(q.trim());
          const apiUrl = `https://api.fromscratch.web.id/v1/api/generate/brat?text=${encodedText}`;

          const { data: response } = await axios.get(apiUrl, { timeout: 15000 });

          if (response.status !== 200 || !response.data) {
            console.error("API Brat Error Response:", response);
            await reactError();
            return bloodsreply(
              `❌ *Gagal membuat gambar Brat:*\nStatus: ${
                response.message || "Data tidak ditemukan"
              }`
            );
          }

          let imageApiUrl = response.data.imageUrl;
          if (response.data.source_website) {
            const apiImageUrl = new URL("/api", response.data.source_website);
            apiImageUrl.searchParams.set("text", q.trim());
            imageApiUrl = apiImageUrl.toString();
          }

          const { data: imageBuffer } = await axios.get(imageApiUrl, {
            headers: { "User-Agent": "Mozilla/5.0" },
            responseType: "arraybuffer",
            timeout: 20000,
          });
          const webpBuffer = await makeSticker(imageBuffer);

          await bloods.sendMessage(
            sender,
            {
              sticker: webpBuffer,
            },
            { quoted: len }
          );
          await reactSuccess();
        } catch (error) {
          console.error("Error Brat via API:", error.message);
          await reactError();
          bloodsreply(
            `❌ *Gagal membuat gambar Brat. Coba teks lain.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;

    case "generate":
      {
        if (!q) return bloodsreply("⚠ *Masukkan promptnya ya!*");

        await reactWait();

        try {
          const encodedPrompt = encodeURIComponent(q.trim());
          const apiUrl = `https://magma-api.biz.id/edits/generate?prompt=${encodedPrompt}`;

          const { data: response } = await axios.get(apiUrl, { timeout: 20000 });

          if (!response?.status || !response.result?.image) {
            console.error("API Generate Error Response:", response);
            await reactError();
            return bloodsreply(
              `❌ *Gagal generate gambar:*\nStatus: ${
                response?.message || "Data tidak ditemukan"
              }`
            );
          }

          const base64Data = response.result.image.replace(
            /^data:image\/png;base64,/,
            ""
          );
          const imageBuffer = Buffer.from(base64Data, "base64");

          await bloods.sendMessage(
            sender,
            {
              image: imageBuffer,
            },
            { quoted: len }
          );
          await reactSuccess();
        } catch (error) {
          console.error("Error Generate via API:", error.message);
          await reactError();
          bloodsreply(
            `❌ *Gagal generate gambar. Coba prompt lain.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;

    default: {
      // Reply Pesan Tidak Dikenal
      // bloodsreply(globalThis.mess.default)
    }
  }
};
