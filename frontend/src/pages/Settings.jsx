import React, { useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const currencies = [
  { code: "ZAR", label: "ZAR — South African rand (R)" },
  { code: "USD", label: "USD — US dollar ($)" },
  { code: "GBP", label: "GBP — British pound (£)" },
  { code: "EUR", label: "EUR — euro (€)" },
  { code: "AUD", label: "AUD — Australian dollar ($)" },
];

const MAX_LOGO_SIZE = 5 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export default function Settings() {
  const { setCurrency: setAuthCurrency } = useAuth();
  const [yardName, setYardName] = useState("Aloe Ridge Equestrian Centre");
  const [country, setCountry] = useState("South Africa");
  const [currency, setCurrency] = useState("ZAR");
  const [logo, setLogo] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const { data } = await api.get("/settings");
        setYardName(data.yard_name);
        setCountry(data.country);
        setCurrency(data.currency);
        setAuthCurrency(data.currency || "ZAR");
        setLogo(data.logo || "");
      } catch (error) {
        setLoadFailed(true);
        toast.error(errMsg(error));
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [setAuthCurrency]);

  async function saveSettings(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put("/settings", {
        yard_name: yardName,
        country,
        currency,
        logo,
      });
      setYardName(data.yard_name);
      setCountry(data.country);
      setCurrency(data.currency);
      setAuthCurrency(data.currency || "ZAR");
      setLogo(data.logo || "");
      setSaved(true);
    } catch (error) {
      toast.error(errMsg(error));
    } finally {
      setSaving(false);
    }
  }

  function selectLogo(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      toast.error("Choose a PNG, JPEG, WebP, or GIF image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_LOGO_SIZE) {
      toast.error("Logo images must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogo(reader.result);
        setSaved(false);
      } else {
        toast.error("Could not read the selected logo.");
      }
    };
    reader.onerror = () => toast.error("Could not read the selected logo.");
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-2 text-2xl font-bold">Yard Settings</h1>
      <p className="mb-6 text-gray-600">
        Set your yard name, country, and preferred currency.
      </p>

      {loadFailed ? (
        <p role="alert" className="text-red-700">
          Settings could not be loaded. Refresh the page before making changes.
        </p>
      ) : (
        <form onSubmit={saveSettings} className="space-y-5">
          <div>
            <label className="mb-1 block font-medium" htmlFor="yardName">
              Yard name
            </label>
            <input
              id="yardName"
              type="text"
              value={yardName}
              onChange={(event) => {
                setYardName(event.target.value);
                setSaved(false);
              }}
              className="w-full rounded border p-3"
              disabled={loading || saving}
            />
          </div>

          <div>
            <label className="mb-1 block font-medium" htmlFor="country">
              Country
            </label>
            <select
              id="country"
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                setSaved(false);
              }}
              className="w-full rounded border p-3"
              disabled={loading || saving}
            >
              <option>South Africa</option>
              <option>United States</option>
              <option>United Kingdom</option>
              <option>Ireland</option>
              <option>Australia</option>
              <option>New Zealand</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium" htmlFor="currency">
              Currency
            </label>
            <select
              id="currency"
              value={currency}
              onChange={(event) => {
                setCurrency(event.target.value);
                setSaved(false);
              }}
              className="w-full rounded border p-3"
              disabled={loading || saving}
            >
              {currencies.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium" htmlFor="yardLogo">
              Yard Logo
            </label>
            <input
              id="yardLogo"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={selectLogo}
              className="block w-full"
              disabled={loading || saving}
            />
            {logo && (
              <div className="mt-3 flex items-center gap-4">
                <img
                  src={logo}
                  alt="Yard logo preview"
                  className="h-20 max-w-40 rounded border object-contain p-1"
                />
                <button
                  type="button"
                  onClick={() => {
                    setLogo("");
                    setSaved(false);
                  }}
                  className="text-sm text-red-700 underline"
                  disabled={saving}
                >
                  Remove logo
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="rounded bg-green-700 px-5 py-3 font-medium text-white disabled:opacity-50"
            disabled={loading || saving}
          >
            {saving ? "Saving…" : "Save settings"}
          </button>

          {saved && (
            <p className="font-medium text-green-700">Settings saved.</p>
          )}
        </form>
      )}
    </main>
  );
}
