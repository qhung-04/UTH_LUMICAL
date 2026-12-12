"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2 } from "lucide-react";

type SettingsFormProps = {
  email: string;
  name: string;
  phone: string;
};

type Notice = { kind: "success" | "error"; message: string } | null;

async function requestJson(url: string, body: Record<string, string>, method: "PATCH" | "POST") {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || "Không thể lưu thay đổi, vui lòng thử lại.");
  return result;
}

export function SettingsForm({ email, name, phone }: SettingsFormProps) {
  const router = useRouter();
  const [profile, setProfile] = useState({ name, phone });
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [profileNotice, setProfileNotice] = useState<Notice>(null);
  const [passwordNotice, setPasswordNotice] = useState<Notice>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      await requestJson("/api/auth/me", profile, "PATCH");
      setProfileNotice({ kind: "success", message: "Đã cập nhật thông tin tài khoản." });
      router.refresh();
    } catch (error) {
      setProfileNotice({ kind: "error", message: error instanceof Error ? error.message : "Không thể lưu thay đổi." });
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingPassword(true);
    setPasswordNotice(null);
    try {
      await requestJson("/api/auth/password", password, "POST");
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordNotice({ kind: "success", message: "Đã đổi mật khẩu thành công." });
    } catch (error) {
      setPasswordNotice({ kind: "error", message: error instanceof Error ? error.message : "Không thể đổi mật khẩu." });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card p-5 sm:p-7">
        <p className="eyebrow">ACCOUNT INFORMATION</p>
        <h2 className="mt-3 text-xl">Thông tin tài khoản</h2>
        <form onSubmit={saveProfile} className="mt-7 space-y-5">
          <div>
            <label className="field-label" htmlFor="settings-email">
              Email
            </label>
            <input id="settings-email" className="field bg-soft" value={email} readOnly aria-readonly="true" />
            <p className="mt-1.5 text-xs text-muted">Email chưa thể thay đổi trong phiên bản này.</p>
          </div>

          <div>
            <label className="field-label" htmlFor="settings-name">
              Họ và tên
            </label>
            <input
              id="settings-name"
              className="field"
              value={profile.name}
              onChange={(event) => setProfile((value) => ({ ...value, name: event.target.value }))}
              minLength={2}
              maxLength={80}
              required
            />
          </div>

          <div>
            <label className="field-label" htmlFor="settings-phone">
              Số điện thoại
            </label>
            <input
              id="settings-phone"
              className="field"
              value={profile.phone}
              onChange={(event) => setProfile((value) => ({ ...value, phone: event.target.value }))}
              inputMode="tel"
              placeholder="0905 123 456"
            />
          </div>

          {profileNotice && <Notice notice={profileNotice} />}

          <button type="submit" className="btn btn-brand" disabled={savingProfile}>
            {savingProfile ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
            Lưu thông tin
          </button>
        </form>
      </section>

      <section className="card p-5 sm:p-7">
        <p className="eyebrow">SECURITY</p>
        <h2 className="mt-3 text-xl">Đổi mật khẩu</h2>
        <form onSubmit={changePassword} className="mt-7 space-y-5">
          <PasswordField
            id="settings-current-password"
            label="Mật khẩu hiện tại"
            value={password.currentPassword}
            onChange={(value) => setPassword((state) => ({ ...state, currentPassword: value }))}
          />
          <PasswordField
            id="settings-new-password"
            label="Mật khẩu mới"
            value={password.newPassword}
            onChange={(value) => setPassword((state) => ({ ...state, newPassword: value }))}
            minLength={8}
            maxLength={128}
          />
          <PasswordField
            id="settings-confirm-password"
            label="Xác nhận mật khẩu mới"
            value={password.confirmPassword}
            onChange={(value) => setPassword((state) => ({ ...state, confirmPassword: value }))}
            minLength={8}
            maxLength={128}
          />

          {passwordNotice && <Notice notice={passwordNotice} />}

          <button type="submit" className="btn btn-brand" disabled={savingPassword}>
            {savingPassword ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
            Đổi mật khẩu
          </button>
        </form>
      </section>
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  minLength,
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
  maxLength?: number;
}) {
  return (
    <div>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="password"
        className="field"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        minLength={minLength}
        maxLength={maxLength}
        required
      />
    </div>
  );
}

function Notice({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <p
      className={
        notice.kind === "success"
          ? "flex items-start gap-2 border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700"
          : "flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand"
      }
      role="alert"
    >
      {notice.kind === "success" ? <Check size={15} className="mt-0.5 shrink-0" /> : <AlertCircle size={15} className="mt-0.5 shrink-0" />}
      {notice.message}
    </p>
  );
}
