"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

type Option = { value: string; label: string };

export function PropertySearch({
  locale,
  areas,
  types,
  labels,
  initial,
}: {
  locale: string;
  areas: string[];
  types: string[];
  labels: Record<string, string>;
  initial: Record<string, string>;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    area: initial.area ?? "",
    type: initial.type ?? "",
    bedrooms: initial.bedrooms ?? "",
    minPrice: initial.minPrice ?? "",
    maxPrice: initial.maxPrice ?? "",
    source: initial.source ?? "",
  });

  const buildUrl = (values: typeof form) => {
    const params = new URLSearchParams();
    Object.entries(values).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return `/${locale}/properties${qs ? `?${qs}` : ""}`;
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(buildUrl(form));
      }}
      className="grid grid-cols-2 gap-3 rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-[#11161d] p-4 md:grid-cols-3 lg:grid-cols-6"
    >
      <label className="flex flex-col gap-1.5 text-[11px] tracking-[0.04em] text-[#a7a39d] uppercase">
        {labels.area}
        <select
          value={form.area}
          onChange={(e) => setForm({ ...form, area: e.target.value })}
          className="field-input !py-2.5 !text-[13px]"
        >
          <option value="">{labels.allAreas}</option>
          {areas.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-[11px] tracking-[0.04em] text-[#a7a39d] uppercase">
        {labels.type}
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="field-input !py-2.5 !text-[13px]"
        >
          <option value="">{labels.allTypes}</option>
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-[11px] tracking-[0.04em] text-[#a7a39d] uppercase">
        {labels.bedrooms}
        <select
          value={form.bedrooms}
          onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
          className="field-input !py-2.5 !text-[13px]"
        >
          <option value="">{labels.anyBedrooms}</option>
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>{n === 0 ? "Studio" : `${n}+`}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-[11px] tracking-[0.04em] text-[#a7a39d] uppercase">
        {labels.minPrice}
        <input
          type="number"
          min={0}
          step={50000}
          value={form.minPrice}
          onChange={(e) => setForm({ ...form, minPrice: e.target.value })}
          placeholder="500000"
          className="field-input !py-2.5 !text-[13px]"
        />
      </label>
      <label className="flex flex-col gap-1.5 text-[11px] tracking-[0.04em] text-[#a7a39d] uppercase">
        {labels.maxPrice}
        <input
          type="number"
          min={0}
          step={50000}
          value={form.maxPrice}
          onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
          placeholder="5000000"
          className="field-input !py-2.5 !text-[13px]"
        />
      </label>
      <label className="flex flex-col gap-1.5 text-[11px] tracking-[0.04em] text-[#a7a39d] uppercase">
        {labels.source}
        <select
          value={form.source}
          onChange={(e) => setForm({ ...form, source: e.target.value })}
          className="field-input !py-2.5 !text-[13px]"
        >
          <option value="">{labels.allSources}</option>
          <option value="DEVELOPER">{labels.developer}</option>
          <option value="SECONDARY">{labels.secondary}</option>
          <option value="FEED">{labels.feed}</option>
        </select>
      </label>
            <div className="col-span-2 flex items-end gap-2 md:col-span-3 lg:col-span-6">
        <button type="submit" className="btn-primary !h-10 !px-5 !text-[12px]">
          <Search className="h-4 w-4" /> {labels.search}
        </button>
        <button
          type="button"
          onClick={() => {
            const empty = { area: "", type: "", bedrooms: "", minPrice: "", maxPrice: "", source: "" };
            setForm(empty);
            router.push(`/${locale}/properties`);
          }}
          className="btn-ghost !h-10 !px-5 !text-[12px]"
        >
          {labels.reset}
        </button>
      </div>
    </form>
  );
}
