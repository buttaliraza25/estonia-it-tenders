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

def fetch_estonia_ted
