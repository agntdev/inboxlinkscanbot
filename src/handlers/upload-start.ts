import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { registerMainMenuItem } from "../toolkit/index.js";

// This is intentionally a narrow, non-retaining upload surface. Processing
// email/password combo files or attempting third-party logins would expose the
// bot to credential-stuffing, so credentials are never downloaded or stored.
export function registerMenu(): void {
  registerMainMenuItem({ label: "رفع ملف", data: "upload:start", order: 10 });
}

registerMenu();

const composer = new Composer<Ctx>();

function configuredOwnerChatId(ctx: Ctx): string | undefined {
  const workerEnv = (ctx as Ctx & { env?: { ADMIN_CHAT_ID?: string } }).env;
  if (workerEnv?.ADMIN_CHAT_ID?.trim()) return workerEnv.ADMIN_CHAT_ID.trim();
  if (typeof process !== "undefined") return process.env.ADMIN_CHAT_ID?.trim() || undefined;
  return undefined;
}

function isOwner(ctx: Ctx): boolean {
  const ownerChatId = configuredOwnerChatId(ctx);
  return !ownerChatId || String(ctx.chat?.id) === ownerChatId;
}

async function rejectNonOwner(ctx: Ctx): Promise<boolean> {
  if (isOwner(ctx)) return false;
  await ctx.reply("هذا البوت مخصص للمالك فقط.");
  return true;
}

composer.callbackQuery("upload:start", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (await rejectNonOwner(ctx)) return;

  ctx.session.uploadStep = "awaiting_file";
  await ctx.reply(
    "لا أستطيع فحص بيانات تسجيل الدخول أو الاحتفاظ بها. لا ترسل ملفاً يحتوي على عناوين بريد وكلمات مرور.",
  );
});

composer.on("message:document", async (ctx, next) => {
  if (ctx.session.uploadStep !== "awaiting_file") return next();
  if (await rejectNonOwner(ctx)) return;

  // Do not call getFile or retain the Telegram file id: that would retrieve
  // credential material. Clear the ephemeral prompt immediately instead.
  ctx.session.uploadStep = undefined;
  await ctx.reply("لم تتم معالجة الملف حفاظاً على أمان بيانات تسجيل الدخول.");
});

export default composer;
