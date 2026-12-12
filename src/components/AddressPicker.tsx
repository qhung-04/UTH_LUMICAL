"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Loader2, MapPin, Search } from "lucide-react";
import { normalizeText } from "@/lib/search";
import { cx } from "@/lib/utils";

type Option = { code: number; name: string };

export type AddressValue = {
  provinceCode: number | null;
  provinceName: string;
  wardCode: number | null;
  wardName: string;
  street: string;
};

export const EMPTY_ADDRESS: AddressValue = { provinceCode: null, provinceName: "", wardCode: null, wardName: "", street: "" };

export function formatAddress(value: AddressValue) {
  return [value.street.trim(), value.wardName, value.provinceName].filter(Boolean).join(", ");
}

export function isAddressComplete(value: AddressValue) {
  return Boolean(value.provinceCode && value.wardCode && value.street.trim().length >= 3);
}

function SearchSelect({
  id,
  label,
  placeholder,
  options,
  value,
  disabled,
  loading,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  options: Option[];
  value: Option | null;
  disabled?: boolean;
  loading?: boolean;
  onChange: (option: Option) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = normalizeText(query);
    if (!needle) return options;
    return options.filter((option) => normalizeText(option.name).includes(needle));
  }, [options, query]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <div className="relative">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((state) => !state)}
        className={cx("field flex items-center justify-between gap-2 text-left", !value && "text-muted", disabled && "opacity-60")}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate">{value ? value.name : placeholder}</span>
        {loading ? <Loader2 size={15} className="shrink-0 animate-spin text-muted" /> : <ChevronDown size={15} className="shrink-0 text-muted" />}
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-md border border-line bg-white shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <Search size={14} className="text-muted" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Gõ để tìm nhanh…"
              className="w-full bg-transparent text-[14px] outline-none"
              aria-label={"Tìm " + label.toLowerCase()}
            />
          </div>
          <ul role="listbox" className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-[13px] text-muted">Không có kết quả phù hợp</li>
            ) : (
              filtered.map((option) => (
                <li key={option.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={value?.code === option.code}
                    onClick={() => {
                      onChange(option);
                      setOpen(false);
                    }}
                    className={cx(
                      "block w-full px-3 py-2 text-left text-[14px] hover:bg-soft",
                      value?.code === option.code ? "font-semibold text-brand" : "text-body",
                    )}
                  >
                    {option.name}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export function AddressPicker({ value, onChange }: { value: AddressValue; onChange: (next: AddressValue) => void }) {
  const [provinces, setProvinces] = useState<Option[]>([]);
  const [wards, setWards] = useState<Option[]>([]);
  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [loadingWards, setLoadingWards] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/dia-chi")
      .then((response) => response.json())
      .then((result) => {
        if (alive && result.success) setProvinces(result.data);
      })
      .finally(() => alive && setLoadingProvinces(false));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!value.provinceCode) {
      setWards([]);
      return;
    }
    let alive = true;
    setLoadingWards(true);
    fetch("/api/dia-chi?province=" + value.provinceCode)
      .then((response) => response.json())
      .then((result) => {
        if (alive && result.success) setWards(result.data.wards);
      })
      .finally(() => alive && setLoadingWards(false));
    return () => {
      alive = false;
    };
  }, [value.provinceCode]);

  const province = provinces.find((item) => item.code === value.provinceCode) ?? null;
  const ward = wards.find((item) => item.code === value.wardCode) ?? null;

  return (
    <div className="space-y-4" data-testid="address-picker">
      <div className="grid gap-4 sm:grid-cols-2">
        <SearchSelect
          id="address-province"
          label="Tỉnh / Thành phố"
          placeholder="Chọn tỉnh, thành phố"
          options={provinces}
          value={province}
          loading={loadingProvinces}
          onChange={(option) =>
            onChange({ ...value, provinceCode: option.code, provinceName: option.name, wardCode: null, wardName: "" })
          }
        />
        <SearchSelect
          id="address-ward"
          label="Phường / Xã"
          placeholder={value.provinceCode ? "Chọn phường, xã" : "Chọn tỉnh/thành trước"}
          options={wards}
          value={ward}
          disabled={!value.provinceCode}
          loading={loadingWards}
          onChange={(option) => onChange({ ...value, wardCode: option.code, wardName: option.name })}
        />
      </div>

      <div>
        <label className="field-label" htmlFor="address-street">
          Số nhà, tên đường
        </label>
        <input
          id="address-street"
          className="field"
          value={value.street}
          onChange={(event) => onChange({ ...value, street: event.target.value })}
          placeholder="12 Nguyễn Trãi"
          required
        />
      </div>

      {isAddressComplete(value) && (
        <p className="flex items-start gap-2 rounded-md border border-line bg-soft px-3.5 py-2.5 text-[13px] text-body" data-testid="address-preview">
          <MapPin size={14} className="mt-0.5 shrink-0 text-brand" />
          {formatAddress(value)}
        </p>
      )}
    </div>
  );
}
