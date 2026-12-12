"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  function resetForm() {
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    resetForm();
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-success/30 bg-success/5 p-5 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <p className="text-[15px] font-semibold text-ink">
          Đã gửi lời nhắn, LumiCal sẽ liên hệ lại sớm.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="btn btn-outline btn-sm mt-4"
        >
          Gửi lời nhắn khác
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            Họ tên
          </label>
          <input
            id="contact-name"
            type="text"
            className="field"
            placeholder="Nguyễn Văn A"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="field-label">
            Số điện thoại
          </label>
          <input
            id="contact-phone"
            type="tel"
            className="field"
            placeholder="0905 123 456"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-email" className="field-label">
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          className="field"
          placeholder="ban@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="field-label">
          Nội dung
        </label>
        <textarea
          id="contact-message"
          className="field min-h-[140px] resize-y"
          placeholder="Bạn cần tư vấn thiết kế bộ lịch AR như thế nào?"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />
      </div>

      <button type="submit" className="btn btn-brand btn-block">
        <Send className="h-4 w-4" />
        Gửi lời nhắn
      </button>
    </form>
  );
}
