import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  ExternalLink,
  Plus,
  X,
  Briefcase,
  Building2,
  Database,
  Code2,
  Copy,
  Check,
} from 'lucide-react';

const INITIAL_TENDERS = [
  {
    id: 'RHR-289412',
    title: 'Kasutajatugi ja töökohtade haldus (IT & Desktop Support)',
    organization: 'Riigi Tugiteenuste Keskus / Tallinn Cluster',
    source: 'RHR',
    sourceLabel: 'Riigihanked (RHR)',
    location: 'Tallinn',
    workMode: 'Hybrid / Tallinn On-Site',
    language: 'ET',
    cpvCode: '72611000-6',
    contractType: 'B2B Framework / OÜ',
    deadline: '2026-12-18',
    estimatedValue: '€48,000',
    status: 'New',
    tags: ['Windows 11', 'Intune', 'Service Desk', 'Estonian'],
    url: 'https://riigihanked.riik.ee',
    summary:
      'Ongoing desktop support, workstation imaging, endpoint policy checks, and ticket escalation for public-sector offices in Tallinn.',
    notes: '',
  },
  {
    id: 'TED-741902-2026',
    title: 'IT Infrastructure, Endpoint & Helpdesk Support Services (Estonia)',
    organization: 'Estonian Public Sector Contracting Authority',
    source: 'TED',
    sourceLabel: 'EU TED',
    location: 'Tallinn',
    workMode: 'Tallinn & Harjumaa',
    language: 'EN',
    cpvCode: '72600000-6',
    contractType: 'Public Tender (B2B)',
    deadline: '2026-12-29',
    estimatedValue: '€135,000',
    status: 'Reviewing',
    tags: ['M365', 'Entra ID', 'Endpoint Support', 'SLA'],
    url: 'https://ted.europa.eu',
    summary:
      'Multi-site IT support and technical assistance covering user account provisioning, workstation maintenance, and second-line coordination.',
    notes: 'Check CPV lot requirements and OÜ turnover criteria.',
  },
  {
    id: 'MF-88310',
    title: 'Contract IT Support Engineer / Desktop Specialist (Tallinn)',
    organization: 'Baltic Logistics & Freight OÜ',
    source: 'MeetFrank',
    sourceLabel: 'MeetFrank',
    location: 'Tallinn',
    workMode: 'On-Site (Tallinn)',
    language: 'EN',
    cpvCode: '72611000-6',
    contractType: 'B2B Freelance / Contract',
    deadline: '2026-12-12',
    estimatedValue: '€45–€55/h',
    status: 'New',
    tags: ['Windows', 'Intune', 'Network', 'English'],
    url: 'https://meetfrank.com',
    summary:
      'Short-term and rolling B2B contract supporting office laptops, printers, VPN access, and onboarding for ~180 users in Tallinn.',
    notes: '',
  },
  {
    id: 'CVEE-55201',
    title: 'IT-spetsialist / Kasutajatoe spetsialist (B2B / Osaline koormus)',
    organization: 'Harju Äriteenused OÜ',
    source: 'CV.ee',
    sourceLabel: 'CV.ee B2B',
    location: 'Harjumaa',
    workMode: 'Hybrid (Tallinn / Harjumaa)',
    language: 'ET',
    cpvCode: '50312000-5',
    contractType: 'B2B / OÜ',
    deadline: '2026-12-15',
    estimatedValue: '€2,800/mo',
    status: 'New',
    tags: ['Kasutajatugi', 'Hardware', 'AD / Entra', 'B2B'],
    url: 'https://www.cv.ee',
    summary:
      'Desktop and peripheral support, local hardware diagnostics, and user troubleshooting across offices in Tallinn and surrounding Harjumaa.',
    notes: '',
  },
  {
    id: 'UW-994120',
    title: 'Microsoft Intune & Windows Autopilot Rollout Specialist',
    organization: 'Nordic Retail Group (Remote / Estonia)',
    source: 'Upwork',
    sourceLabel: 'Upwork',
    location: 'Remote',
    workMode: 'Remote (EE / EU)',
    language: 'EN',
    cpvCode: '72600000-6',
    contractType: 'Freelance Project',
    deadline: '2026-12-20',
    estimatedValue: '€3,600 fixed',
    status: 'Bid Submitted',
    tags: ['Intune', 'Autopilot', 'PowerShell', 'Windows 11'],
    url: 'https://www.upwork.com',
    summary:
      'Configure Autopilot enrollment profiles, OMA-URI device settings, and documentation for a 250-device Windows 11 refresh.',
    notes: 'Submitted proposal highlighting Autopilot + Intune troubleshooting.',
  },
  {
    id: 'RHR-290104',
    title: 'Arvutite ja võrguseadmete hooldus (Tartu & Lõuna-Eesti)',
    organization: 'Lõuna-Eesti Hariduskeskus',
    source: 'RHR',
    sourceLabel: 'Riigihanked (RHR)',
    location: 'Tartu',
    workMode: 'Tartu On-Site',
    language: 'ET',
    cpvCode: '50312000-5',
    contractType: 'Public Tender (B2B)',
    deadline: '2027-01-08',
    estimatedValue: '€32,500',
    status: 'New',
    tags: ['Hooldus', 'Desktop', 'Estonian', 'RHR'],
    url: 'https://riigihanked.riik.ee',
    summary:
      'Preventive maintenance and fault resolution for desktop computers, lab stations, and classroom AV/IT equipment in Tartu.',
    notes: '',
  },
];

const STATUS_OPTIONS = ['New', 'Reviewing', 'Bid Submitted', 'Ignored'];

const STATUS_STYLES = {
  New: 'bg-blue-50 text-blue-700 border-blue-200',
  Reviewing: 'bg-amber-50 text-amber-700 border-amber-200',
  'Bid Submitted': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Ignored: 'bg-slate-100 text-slate-500 border-slate-200',
};

const PYTHON_SCRIPT = `import os
import requests

TED_SEARCH_URL = "https://api.ted.europa.eu/v3/notices/search"
SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

# Estonia (CY=EST) + IT support / maintenance CPV codes
QUERY = '(CY=EST) AND (PC=72600000 OR PC=72611000 OR PC=50312000)'

def fetch_estonia_ted_tenders(limit: int = 25):
    payload = {
        "query": QUERY,
        "fields": ["ND", "TI", "PD", "DT", "PC", "CY"],
        "page": 1,
        "limit": limit,
    }
    resp = requests.post(TED_SEARCH_URL, json=payload, timeout=30)
    resp.raise_for_status()
    data = resp.json()
    notices = data.get("notices", [])
    normalized = []
    for n in notices:
        nd = n.get("ND", "UNKNOWN")
        normalized.append({
            "id": f"TED-{nd}",
            "title": str(n.get("TI", "Estonia IT Support Tender"))[:180],
            "organization": "EU TED Contracting Authority (Estonia)",
            "source": "TED",
            "location": "Estonia",
            "language": "EN/ET",
            "cpv_code": str(n.get("PC", "72600000")),
            "deadline": str(n.get("DT", "")),
            "url": f"https://ted.europa.eu/en/notice/-/detail/{nd}",
        })
    return normalized

def upsert_to_supabase(rows):
    if not SUPABASE_URL or not SUPABASE_KEY or not rows:
        print(f"Fetched {len(rows)} notices (set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY to save).")
        return
    url = f"{SUPABASE_URL}/rest/v1/tenders"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates",
    }
    r = requests.post(url, headers=headers, json=rows, timeout=30)
    r.raise_for_status()
    print(f"Upserted {len(rows)} tenders into Supabase.")

if __name__ == "__main__":
    items = fetch_estonia_ted_tenders()
    upsert_to_supabase(items)
`;

const SUPABASE_SQL = `create table if not exists public.tenders (
  id text primary key,
  title text not null,
  organization text not null,
  source text not null,
  location text not null default 'Tallinn',
  work_mode text not null default 'Hybrid',
  language text not null default 'EN',
  cpv_code text,
  contract_type text not null default 'B2B',
  deadline date,
  estimated_value text,
  status text not null default 'New',
  tags text[] not null default '{}',
  url text,
  summary text,
  notes text default '',
  created_at timestamptz not null default now()
);

create index if not exists tenders_location_idx on public.tenders (location);
create index if not exists tenders_status_idx on public.tenders (status);
create index if not exists tenders_deadline_idx on public.tenders (deadline);
`;

export default function App() {
  const [tenders, setTenders] = useState(INITIAL_TENDERS);
  const [activeTab, setActiveTab] = useState('radar');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedTenderId, setSelectedTenderId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedBlock, setCopiedBlock] = useState('');

  const [newTender, setNewTender] = useState({
    title: '',
    organization: '',
    source: 'RHR',
    location: 'Tallinn',
    workMode: 'Hybrid / Tallinn On-Site',
    language: 'EN',
    cpvCode: '72611000-6',
    contractType: 'B2B / OÜ',
    deadline: '2026-12-31',
    estimatedValue: '€50/h',
    url: 'https://riigihanked.riik.ee',
    tagsText: 'Desktop Support, Windows 11, Intune',
    summary: '',
  });

  const selectedTender = useMemo(
    () => tenders.find((t) => t.id === selectedTenderId) || null,
    [tenders, selectedTenderId]
  );

  const filteredTenders = useMemo(() => {
    return tenders.filter((item) => {
      if (locationFilter !== 'All' && item.location !== locationFilter) return false;
      if (sourceFilter !== 'All' && item.source !== sourceFilter) return false;
      if (languageFilter !== 'All' && item.language !== languageFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [
          item.id,
          item.title,
          item.organization,
          item.location,
          item.cpvCode,
          item.contractType,
          ...(item.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tenders, searchQuery, locationFilter, sourceFilter, languageFilter, statusFilter]);

  const metrics = useMemo(() => {
    const total = tenders.length;
    const tallinnCount = tenders.filter(
      (t) => t.location === 'Tallinn' || t.location === 'Harjumaa'
    ).length;
    const activeBids = tenders.filter(
      (t) => t.status === 'Reviewing' || t.status === 'Bid Submitted'
    ).length;
    const enFriendly = tenders.filter((t) => t.language === 'EN').length;
    return { total, tallinnCount, activeBids, enFriendly };
  }, [tenders]);

  const updateTenderStatus = (id, nextStatus) => {
    setTenders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  };

  const updateTenderNotes = (id, nextNotes) => {
    setTenders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes: nextNotes } : item))
    );
  };

  const handleAddTender = (e) => {
    e.preventDefault();
    if (!newTender.title.trim() || !newTender.organization.trim()) return;
    const created = {
      id: `MANUAL-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTender.title.trim(),
      organization: newTender.organization.trim(),
      source: newTender.source,
      sourceLabel:
        newTender.source === 'RHR'
          ? 'Riigihanked (RHR)'
          : newTender.source === 'TED'
          ? 'EU TED'
          : newTender.source,
      location: newTender.location,
      workMode: newTender.workMode,
      language: newTender.language,
      cpvCode: newTender.cpvCode.trim() || '72611000-6',
      contractType: newTender.contractType.trim() || 'B2B / OÜ',
      deadline: newTender.deadline || '2026-12-31',
      estimatedValue: newTender.estimatedValue.trim() || 'TBD',
      status: 'New',
      tags: newTender.tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      url: newTender.url.trim() || 'https://riigihanked.riik.ee',
      summary:
        newTender.summary.trim() ||
        'Manually logged IT / desktop support tender or B2B freelance opportunity.',
      notes: '',
    };
    setTenders((prev) => [created, ...prev]);
    setShowAddModal(false);
    setNewTender({
      title: '',
      organization: '',
      source: 'RHR',
      location: 'Tallinn',
      workMode: 'Hybrid / Tallinn On-Site',
      language: 'EN',
      cpvCode: '72611000-6',
      contractType: 'B2B / OÜ',
      deadline: '2026-12-31',
      estimatedValue: '€50/h',
      url: 'https://riigihanked.riik.ee',
      tagsText: 'Desktop Support, Windows 11, Intune',
      summary: '',
    });
  };

  const copyToClipboard = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBlock(key);
      setTimeout(() => setCopiedBlock(''), 1800);
    } catch {
      setCopiedBlock('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  Estonia IT &amp; B2B Tender Radar
                </h1>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                  Tallinn &amp; EE
                </span>
              </div>
              <p className="text-xs text-slate-500">
                IT Support &amp; Desktop Support Tenders (RHR · EU TED) &amp; B2B Freelance Tracker
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab('radar')}
                className={`rounded-md px-3 py-1.5 transition ${
                  activeTab === 'radar'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Opportunities ({filteredTenders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pipeline')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
                  activeTab === 'pipeline'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                Data Pipeline &amp; Setup
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Add Lead
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'radar' ? (
          <>
            <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-medium text-slate-500">Tracked Leads</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{metrics.total}</p>
                <p className="mt-0.5 text-xs text-slate-400">RHR, EU TED &amp; Freelance</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-medium text-slate-500">Tallinn / Harjumaa</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{metrics.tallinnCount}</p>
                <p className="mt-0.5 text-xs text-slate-400">Local &amp; hybrid support</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-medium text-slate-500">Active Bid Pipeline</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{metrics.activeBids}</p>
                <p className="mt-0.5 text-xs text-slate-400">Reviewing or submitted</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-medium text-slate-500">English-Friendly</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{metrics.enFriendly}</p>
                <p className="mt-0.5 text-xs text-slate-400">EN working language</p>
              </div>
            </section>

            <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="relative md:col-span-4">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Intune, desktop, CPV 72611000, Tallinn..."
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <select
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
                  >
                    <option value="All">All Locations</option>
                    <option value="Tallinn">Tallinn</option>
                    <option value="Harjumaa">Harjumaa</option>
                    <option value="Tartu">Tartu</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
                  >
                    <option value="All">All Sources</option>
                    <option value="RHR">RHR (Estonia)</option>
                    <option value="TED">EU TED</option>
                    <option value="MeetFrank">MeetFrank</option>
                    <option value="CV.ee">CV.ee B2B</option>
                    <option value="Upwork">Upwork</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <select
                    value={languageFilter}
                    onChange={(e) => setLanguageFilter(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
                  >
                    <option value="All">Any Language</option>
                    <option value="EN">English (EN)</option>
                    <option value="ET">Estonian (ET)</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
                  >
                    <option value="All">All Statuses</option>
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Opportunity &amp; Organization</th>
                      <th className="px-4 py-3">Source &amp; CPV</th>
                      <th className="px-4 py-3">Location &amp; Lang</th>
                      <th className="px-4 py-3">Deadline &amp; Value</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTenders.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-4 py-10 text-center text-slate-500">
                          No matching IT/desktop support tenders found. Try clearing a filter or
                          adding a manual lead.
                        </td>
                      </tr>
                    ) : (
                      filteredTenders.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedTenderId(item.id)}
                          className="cursor-pointer transition hover:bg-slate-50"
                        >
                          <td className="px-4 py-3.5 align-top">
                            <div className="font-semibold text-slate-900">{item.title}</div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                              <Building2 className="h-3.5 w-3.5 shrink-0" />
                              <span>{item.organization}</span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1">
                              {(item.tags || []).slice(0, 4).map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top text-xs">
                            <div className="font-semibold text-slate-800">{item.sourceLabel}</div>
                            <div className="mt-0.5 text-slate-500">CPV: {item.cpvCode}</div>
                            <div className="mt-0.5 text-slate-400">{item.contractType}</div>
                          </td>

                          <td className="px-4 py-3.5 align-top text-xs">
                            <div className="flex items-center gap-1 font-medium text-slate-800">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              <span>{item.location}</span>
                            </div>
                            <div className="mt-0.5 text-slate-500">{item.workMode}</div>
                            <span className="mt-1 inline-block rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                              {item.language}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 align-top text-xs">
                            <div className="flex items-center gap-1 font-medium text-slate-800">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              <span>{item.deadline}</span>
                            </div>
                            <div className="mt-1 font-semibold text-slate-900">
                              {item.estimatedValue}
                            </div>
                          </td>

                          <td
                            className="px-4 py-3.5 align-top"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <select
                              value={item.status}
                              onChange={(e) => updateTenderStatus(item.id, e.target.value)}
                              className={`rounded-full border px-2.5 py-1 text-xs font-semibold focus:outline-none ${
                                STATUS_STYLES[item.status] || STATUS_STYLES.New
                              }`}
                            >
                              {STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td
                            className="px-4 py-3.5 text-right align-top"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              <span>Source</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <section className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-slate-900">
                <Code2 className="h-5 w-5" />
                <h2 className="text-base font-bold">
                  1. EU TED Search API Fetcher (Estonia CPV 72600000 / 72611000 / 50312000)
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Run this script on a schedule (e.g., GitHub Actions cron) to query published EU/Estonia
                IT support notices and upsert them into Supabase.
              </p>

              <div className="relative mt-3">
                <button
                  type="button"
                  onClick={() => copyToClipboard('py', PYTHON_SCRIPT)}
                  className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  {copiedBlock === 'py' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Python</span>
                    </>
                  )}
                </button>
                <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
                  <code>{PYTHON_SCRIPT}</code>
                </pre>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-slate-900">
                <Database className="h-5 w-5" />
                <h2 className="text-base font-bold">2. Supabase PostgreSQL Table Schema</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Paste this SQL into your Supabase SQL Editor to create the <code>tenders</code> table.
              </p>

              <div className="relative mt-3">
                <button
                  type="button"
                  onClick={() => copyToClipboard('sql', SUPABASE_SQL)}
                  className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  {copiedBlock === 'sql' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy SQL</span>
                    </>
                  )}
                </button>
                <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
                  <code>{SUPABASE_SQL}</code>
                </pre>
              </div>
            </div>
          </section>
        )}
      </main>

      {selectedTender && (
        <div className="fixed inset-0 z-30 flex justify-end bg-slate-900/40">
          <div className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-white p-6 shadow-xl">
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-semibold text-indigo-600">
                    {selectedTender.id} · {selectedTender.sourceLabel}
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    {selectedTender.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {selectedTender.organization}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTenderId(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
                <div>
                  <span className="text-slate-400">Location</span>
                  <p className="font-semibold text-slate-800">
                    {selectedTender.location} ({selectedTender.workMode})
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Deadline / Value</span>
                  <p className="font-semibold text-slate-800">
                    {selectedTender.deadline} · {selectedTender.estimatedValue}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">CPV / Contract</span>
                  <p className="font-semibold text-slate-800">
                    {selectedTender.cpvCode} · {selectedTender.contractType}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Language</span>
                  <p className="font-semibold text-slate-800">{selectedTender.language}</p>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Scope Summary
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {selectedTender.summary}
                </p>
              </div>

              <div className="mt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Bid &amp; Qualification Notes
                </h3>
                <textarea
                  rows={4}
                  value={selectedTender.notes || ''}
                  onChange={(e) => updateTenderNotes(selectedTender.id, e.target.value)}
                  placeholder="Add notes on OÜ eligibility, Estonian language requirement, rate, or deadline prep..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-800 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
              <a
                href={selectedTender.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <span>Open Original Posting</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setSelectedTenderId(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleAddTender}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                Add Tender or B2B Freelance Lead
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Title *</label>
                <input
                  type="text"
                  required
                  value={newTender.title}
                  onChange={(e) => setNewTender({ ...newTender, title: e.target.value })}
                  placeholder="e.g., Desktop Support Specialist (Tallinn)"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTender.organization}
                    onChange={(e) =>
                      setNewTender({ ...newTender, organization: e.target.value })
                    }
                    placeholder="e.g., Tallinna Linn / Client OÜ"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Source</label>
                  <select
                    value={newTender.source}
                    onChange={(e) => setNewTender({ ...newTender, source: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    <option value="RHR">RHR</option>
                    <option value="TED">TED</option>
                    <option value="MeetFrank">MeetFrank</option>
                    <option value="CV.ee">CV.ee</option>
                    <option value="Upwork">Upwork</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Location</label>
                  <select
                    value={newTender.location}
                    onChange={(e) => setNewTender({ ...newTender, location: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    <option value="Tallinn">Tallinn</option>
                    <option value="Harjumaa">Harjumaa</option>
                    <option value="Tartu">Tartu</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Language</label>
                  <select
                    value={newTender.language}
                    onChange={(e) => setNewTender({ ...newTender, language: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    <option value="EN">EN</option>
                    <option value="ET">ET</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Deadline</label>
                  <input
                    type="date"
                    value={newTender.deadline}
                    onChange={(e) => setNewTender({ ...newTender, deadline: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">CPV Code</label>
                  <input
                    type="text"
                    value={newTender.cpvCode}
                    onChange={(e) => setNewTender({ ...newTender, cpvCode: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Value / Rate
                  </label>
                  <input
                    type="text"
                    value={newTender.estimatedValue}
                    onChange={(e) =>
                      setNewTender({ ...newTender, estimatedValue: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={newTender.tagsText}
                  onChange={(e) => setNewTender({ ...newTender, tagsText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Save Opportunity
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
