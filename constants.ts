
import { ToolDefinition, ToolCategory, ExternalServiceConfig } from './types';
import { 
  User, 
  Mail, 
  Phone, 
  Globe, 
  Share2, 
  ShieldAlert, 
  Ghost,
  FileText,
  Cpu,
  MapPin
} from 'lucide-react';

export const TOOLS: ToolDefinition[] = [
  // --- Username & People ---
  {
    id: 'sherlock',
    name: 'Sherlock',
    category: 'username',
    description: 'Hunt down social media accounts by username across social networks',
    version: '0.14.0',
    author: 'Sherlock Project',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Target username', placeholder: 'e.g. jdoe123' },
      { name: 'timeout', type: 'number', required: false, description: 'Time limit per site (seconds)', placeholder: '5' },
      { name: 'tor', type: 'boolean', required: false, description: 'Make requests over Tor', placeholder: 'false' },
      { name: 'nsfw', type: 'boolean', required: false, description: 'Include NSFW sites', placeholder: 'false' }
    ]
  },
  {
    id: 'maigret',
    name: 'Maigret',
    category: 'username',
    description: 'Collect a dossier on a person by username from thousands of sites',
    version: '0.4.4',
    author: 'Soxoj',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Target username', placeholder: 'e.g. jdoe123' },
      { name: 'tags', type: 'string', required: false, description: 'Filter by tags', placeholder: 'e.g. photo,dating' },
      { name: 'pdf', type: 'boolean', required: false, description: 'Generate PDF report', placeholder: 'false' }
    ]
  },
  {
    id: 'whatsmyname',
    name: 'WhatsMyName',
    category: 'username',
    description: 'Enumerate usernames across many websites using the WhatsMyName project',
    version: '1.0.0',
    author: 'WebBreacher',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Target username', placeholder: 'e.g. jdoe123' }
    ]
  },
  {
    id: 'namechk',
    name: 'Namechk',
    category: 'username',
    description: 'Check username availability across hundreds of online services',
    version: '1.0.0',
    author: 'Namechk',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Target username', placeholder: 'jdoe123' }
    ]
  },

  // --- Email Investigation ---
  {
    id: 'theharvester',
    name: 'theHarvester',
    category: 'email',
    description: 'E-mail, subdomain and people names harvester',
    version: '4.2.0',
    author: 'Christian Martorella',
    parameters: [
      { name: 'domain', type: 'string', required: true, description: 'Target domain', placeholder: 'e.g. example.com' },
      { name: 'limit', type: 'number', required: false, description: 'Limit results', placeholder: '500' }
    ]
  },
  {
    id: 'ghunt',
    name: 'GHunt',
    category: 'email',
    description: 'Investigate Google accounts using just an email address',
    version: '2.0.0',
    author: 'mxrch',
    parameters: [
      { name: 'email', type: 'string', required: true, description: 'Target Gmail address', placeholder: 'target@gmail.com' },
      { name: 'docker', type: 'boolean', required: false, description: 'Use Docker container', placeholder: 'false' }
    ]
  },
  {
    id: 'holehe',
    name: 'Holehe',
    category: 'email',
    description: 'Check if an email is attached to an account on 120+ sites',
    version: '1.61',
    author: 'megadose',
    parameters: [
      { name: 'email', type: 'string', required: true, description: 'Email address', placeholder: 'target@example.com' },
      { name: 'only-used', type: 'boolean', required: false, description: 'Show only used emails', placeholder: 'true' }
    ]
  },
  {
    id: 'emailharvester',
    name: 'EmailHarvester',
    category: 'email',
    description: 'Retrieve email addresses from search engines (Legacy tool)',
    version: '1.0',
    author: 'Mal4zr',
    parameters: [
      { name: 'domain', type: 'string', required: true, description: 'Target domain', placeholder: 'example.com' },
      { name: 'engine', type: 'string', required: false, description: 'Search engine (google, bing, yahoo, ask, all)', placeholder: 'all' }
    ]
  },

  // --- Phone Numbers ---
  {
    id: 'phoneinfoga',
    name: 'PhoneInfoga',
    category: 'phone',
    description: 'Advanced information gathering & OSINT framework for phone numbers',
    version: '2.10.0',
    author: 'sundowndev',
    parameters: [
      { name: 'number', type: 'string', required: true, description: 'Phone number with country code', placeholder: 'e.g. +14155550100' }
    ]
  },
  {
    id: 'ignorant',
    name: 'Ignorant',
    category: 'phone',
    description: 'Check if a phone number is used on various sites (Snapchat, Instagram, etc)',
    version: '1.2',
    author: 'megadose',
    parameters: [
      { name: 'number', type: 'string', required: true, description: 'Phone number (no +)', placeholder: '14155550100' }
    ]
  },

  // --- Search & Web Scraping ---
  {
    id: 'photon',
    name: 'Photon',
    category: 'search',
    description: 'Incredibly fast crawler designed for OSINT',
    version: '1.3.0',
    author: 's0md3v',
    parameters: [
      { name: 'url', type: 'string', required: true, description: 'Target URL', placeholder: 'https://example.com' },
      { name: 'level', type: 'number', required: false, description: 'Crawl level', placeholder: '2' }
    ]
  },
  {
    id: 'metabigor',
    name: 'Metabigor',
    category: 'search',
    description: 'Intelligence tool to search via command line (IP, ASN, Org)',
    version: '1.0',
    author: 'j3ssie',
    parameters: [
      { name: 'query', type: 'string', required: true, description: 'Search query (IP/Org/ASN)', placeholder: '1.1.1.1' },
      { name: 'source', type: 'string', required: false, description: 'Source (shodan, censys)', placeholder: 'shodan' }
    ]
  },

  // --- Social Analysis ---
  {
    id: 'twint',
    name: 'Twint',
    category: 'social',
    description: 'Advanced Twitter scraping tool (No API required)',
    version: '2.1.21',
    author: 'TwintProject',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Twitter handle', placeholder: 'e.g. elonmusk' },
      { name: 'since', type: 'string', required: false, description: 'Filter tweets from date', placeholder: '2023-01-01' }
    ]
  },
  {
    id: 'osintgram',
    name: 'Osintgram',
    category: 'social',
    description: 'Instagram OSINT tool to perform analysis on an Instagram account',
    version: '1.0',
    author: 'Datalux',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Instagram target username', placeholder: 'jdoe' },
      { name: 'command', type: 'string', required: true, description: 'Command (info, followers, likes)', placeholder: 'info' }
    ]
  },
  {
    id: 'tigram',
    name: 'Tigram',
    category: 'social',
    description: 'OSINT tool for Telegram users and groups',
    version: '1.0',
    author: 'TigramDev',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Telegram username', placeholder: 'jdoe' }
    ]
  },
  {
    id: 'instalooter',
    name: 'InstaLooter',
    category: 'social',
    description: 'API-less Instagram media downloader and scraper',
    version: '2.4.4',
    author: 'althonos',
    parameters: [
      { name: 'target', type: 'string', required: true, description: 'Target username or hashtag', placeholder: 'jdoe' },
      { name: 'count', type: 'number', required: false, description: 'Number of posts', placeholder: '50' }
    ]
  },
  {
    id: 'social_analyzer',
    name: 'Social Analyzer',
    category: 'social',
    description: 'API & Web App for analyzing & finding a person\'s profile across 1000+ social media',
    version: '2.0',
    author: 'qeeqbox',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Username to find', placeholder: 'jdoe123' },
      { name: 'mode', type: 'string', required: false, description: 'Mode (fast/slow)', placeholder: 'fast' }
    ]
  },
  {
    id: 'profiler',
    name: 'Profiler',
    category: 'social',
    description: 'An OSINT tool to analyze profiles and scrape information',
    version: '1.0',
    author: 'Rog3rSm1th',
    parameters: [
      { name: 'username', type: 'string', required: true, description: 'Target username', placeholder: 'jdoe' }
    ]
  },

  // --- Breach Data ---
  {
    id: 'haveibeenpwned',
    name: 'HaveIBeenPwned',
    category: 'breach',
    description: 'Check if an email account has been compromised in a data breach (CLI/API)',
    version: 'v3',
    author: 'Troy Hunt',
    parameters: [
      { name: 'email', type: 'string', required: true, description: 'Email address', placeholder: 'target@example.com' }
    ]
  },
  {
    id: 'snusbase',
    name: 'Snusbase',
    category: 'breach',
    description: 'Search for leaked data in Snusbase database',
    version: 'CLI 1.0',
    author: 'Snusbase',
    parameters: [
      { name: 'term', type: 'string', required: true, description: 'Search term', placeholder: 'target@example.com' },
      { name: 'type', type: 'string', required: false, description: 'Type (email, username, ip)', placeholder: 'email' }
    ]
  },

  // --- Dark Web ---
  {
    id: 'onionsearch',
    name: 'OnionSearch',
    category: 'darkweb',
    description: 'Search script for scraping URLs on different .onion search engines',
    version: '1.0.0',
    author: 'megadose',
    parameters: [
      { name: 'query', type: 'string', required: true, description: 'Search query', placeholder: 'e.g. hidden service' }
    ]
  },
  {
    id: 'ahmia',
    name: 'Ahmia',
    category: 'darkweb',
    description: 'Search for hidden services on the Tor network using Ahmia.fi',
    version: 'API 1.0',
    author: 'Ahmia',
    parameters: [
      { name: 'query', type: 'string', required: true, description: 'Search query', placeholder: 'passport scan' }
    ]
  },
  {
    id: 'darkdump',
    name: 'Darkdump',
    category: 'darkweb',
    description: 'Script to search on the dark web via command line',
    version: '1.0',
    author: 'joshua1909',
    parameters: [
      { name: 'query', type: 'string', required: true, description: 'Search query', placeholder: 'database leak' }
    ]
  },
  {
    id: 'memex',
    name: 'Memex',
    category: 'darkweb',
    description: 'Deep web search engine and visualization tool',
    version: '2.0',
    author: 'Memex Project',
    parameters: [
      { name: 'query', type: 'string', required: true, description: 'Search keyword', placeholder: 'market' }
    ]
  },

  // --- Public Records ---
  {
    id: 'true_people_search',
    name: 'TruePeopleSearch',
    category: 'public_records',
    description: 'Scrape public record information from TruePeopleSearch (Unofficial)',
    version: '1.0',
    author: 'Community',
    parameters: [
      { name: 'name', type: 'string', required: true, description: 'Full name', placeholder: 'John Doe' },
      { name: 'location', type: 'string', required: false, description: 'City, State or Zip', placeholder: 'New York, NY' }
    ]
  },
  {
    id: 'intelx',
    name: 'IntelX',
    category: 'public_records',
    description: 'Intelligence X CLI - Search public data leaks and records',
    version: 'CLI 0.4',
    author: 'Intelligence X',
    parameters: [
      { name: 'selector', type: 'string', required: true, description: 'Search selector (email, domain, IP, etc.)', placeholder: 'example.com' }
    ]
  },

  // --- Location / Geo ---
  {
    id: 'ip_geolocation',
    name: 'IP Geolocation',
    category: 'location',
    description: 'Locate IP address and retrieve ISP/ASN details',
    version: '1.2',
    author: 'IP-API',
    parameters: [
      { name: 'ip', type: 'string', required: true, description: 'Target IP Address', placeholder: '8.8.8.8' }
    ]
  },
  {
    id: 'address_lookup',
    name: 'Address Lookup',
    category: 'location',
    description: 'Find coordinates and details for a physical address',
    version: '1.0',
    author: 'OSM Nominatim',
    parameters: [
      { name: 'address', type: 'string', required: true, description: 'Physical Address', placeholder: '1600 Amphitheatre Parkway' }
    ]
  },
  {
    id: 'hostname_lookup',
    name: 'Hostname Lookup',
    category: 'location',
    description: 'Resolve valid hostnames to IP addresses and retrieve location data',
    version: '1.0',
    author: 'Godeye Core',
    parameters: [
      { name: 'hostname', type: 'string', required: true, description: 'Target Hostname', placeholder: 'example.com' }
    ]
  },

  // --- Automation / All-in-One ---
  {
    id: 'spiderfoot',
    name: 'SpiderFoot',
    category: 'automation',
    description: 'Automated OSINT for threat intelligence and mapping',
    version: '4.0',
    author: 'Steve Micallef',
    parameters: [
      { name: 'target', type: 'string', required: true, description: 'Target domain, IP, or hostname', placeholder: 'e.g. 192.168.1.1' }
    ]
  },
  {
    id: 'recon-ng',
    name: 'Recon-ng',
    category: 'automation',
    description: 'Full-featured Web Reconnaissance framework with independent modules',
    version: '5.1.2',
    author: 'Tim Tomes',
    parameters: [
      { name: 'domain', type: 'string', required: true, description: 'Target domain', placeholder: 'example.com' },
      { name: 'modules', type: 'string', required: false, description: 'Comma-separated modules', placeholder: 'hackertarget,whois_pocs' }
    ]
  },
  {
    id: 'maltego',
    name: 'Maltego',
    category: 'automation',
    description: 'Interactive data mining tool that renders directed graphs for link analysis',
    version: '4.3.1',
    author: 'Paterva',
    parameters: [
      { name: 'target', type: 'string', required: true, description: 'Target entity', placeholder: 'domain.com' },
      { name: 'transforms', type: 'string', required: false, description: 'Transform set to run', placeholder: 'CTAS-CE' }
    ]
  },
  {
    id: 'datasploit',
    name: 'DataSploit',
    category: 'automation',
    description: 'An OSINT Framework to perform various reconnaissance techniques',
    version: '1.0',
    author: 'DataSploit',
    parameters: [
      { name: 'domain', type: 'string', required: true, description: 'Target domain/email', placeholder: 'example.com' }
    ]
  }
];

export const CATEGORY_ICONS: Record<ToolCategory, any> = {
  username: User,
  email: Mail,
  phone: Phone,
  search: Globe,
  social: Share2,
  breach: ShieldAlert,
  darkweb: Ghost,
  public_records: FileText,
  location: MapPin,
  automation: Cpu
};

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  username: 'Username & People',
  email: 'Email Investigation',
  phone: 'Phone Numbers',
  search: 'Web Scraping',
  social: 'Social Analysis',
  breach: 'Breach Data',
  darkweb: 'Dark Web',
  public_records: 'Public Records',
  location: 'Location Intelligence',
  automation: 'Automation & Frameworks'
};

export const SUPPORTED_EXTERNAL_APIS: ExternalServiceConfig[] = [
  { id: 'hibp', name: 'Have I Been Pwned', description: 'Check for compromised emails' },
  { id: 'shodan', name: 'Shodan', description: 'Search engine for Internet-connected devices' },
  { id: 'virustotal', name: 'VirusTotal', description: 'Analyze suspicious files and URLs' },
  { id: 'censys', name: 'Censys', description: 'Attack surface management' },
  { id: 'alienvault', name: 'AlienVault OTX', description: 'Open Threat Exchange' },
  { id: 'urlscan', name: 'URLScan.io', description: 'Website scanner for suspicious activity' },
  { id: 'greynoise', name: 'GreyNoise', description: 'Filter internet noise' },
  { id: 'securitytrails', name: 'SecurityTrails', description: 'Total domain and IP data' },
  { id: 'binaryedge', name: 'BinaryEdge', description: 'Internet scanning data' },
  { id: 'intelx', name: 'Intelligence X', description: 'Search engine for darknet and leaks' },
];
