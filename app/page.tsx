"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    location: "",
    roofOrientation: "",
    roofSize: "",
    electricityBill: "",
    shadingFactors: "",
    propertyOwnership: "",
    availableIncentives: "",
    netMetering: "",
  });
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setReport("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Failed");
      else setReport(data.report);
    } catch {
      setError("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const isValid = Object.values(form).every((v) => v);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-blue-400 mb-2">AI Solar Panel Assessment</h1>
          <p className="text-slate-400">Generate a comprehensive solar installation assessment and ROI analysis</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Location / Address", name: "location", type: "text", placeholder: "City, State" },
              { label: "Roof Size (sq ft)", name: "roofSize", type: "number", placeholder: "2000" },
              { label: "Current Electricity Bill ($/mo)", name: "electricityBill", type: "number", placeholder: "150" },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-sm font-medium text-slate-300 mb-1">{f.label}</label>
                <input name={f.name} type={f.type} placeholder={f.placeholder} value={form[f.name as keyof typeof form]} onChange={handleChange}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            ))}
            {[
              { label: "Roof Orientation & Pitch", name: "roofOrientation", options: ["South 0-15°", "SouthEast/SouthWest 15-30°", "East/West 30-45°", "North or steep >45°"] },
              { label: "Shading Factors", name: "shadingFactors", options: ["None", "Minimal morning/evening", "Moderate partial day", "Heavy shading"] },
              { label: "Property Ownership", name: "propertyOwnership", options: ["Own - No mortgage", "Own - With mortgage", "Rent"] },
              { label: "Net Metering Availability", name: "netMetering", options: ["Available", "Limited", "Not available"] },
            ].map((s) => (
              <div key={s.name}>
                <label className="block text-sm font-medium text-slate-300 mb-1">{s.label}</label>
                <select name={s.name} value={form[s.name as keyof typeof form]} onChange={handleChange}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select</option>
                  {s.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1">Available Incentives</label>
              <textarea name="availableIncentives" placeholder="Federal ITC, state rebates, local programs..." value={form.availableIncentives} onChange={handleChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500" rows={2} />
            </div>
          </div>

          <button type="submit" disabled={!isValid || loading}
            className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${isValid && !loading ? "bg-blue-500 hover:bg-blue-600 text-white" : "bg-slate-700 text-slate-500 cursor-not-allowed"}`}>
            {loading ? "Generating Assessment..." : "Generate Assessment"}
          </button>
        </form>

        {error && <div className="mt-6 p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-300">{error}</div>}

        {report && (
          <div className="mt-8 bg-slate-900 rounded-xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-green-400 mb-4">Solar Assessment Report</h2>
            <div className="text-slate-300 whitespace-pre-wrap">{report}</div>
          </div>
        )}
      </div>
    </div>
  );
}