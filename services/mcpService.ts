
import { ExecutionResult, ToolDefinition } from '../types';
import { settingsService } from './settingsService';

/**
 * Kali MCP Client Service
 * Connects to the Kali Linux API server for real tool execution
 */

const KALI_API_BASE = 'http://localhost:5000';

// --- Mock Data Generators (kept for fallback when server unavailable) ---

const generateSherlockResults = (username: string) => ({
  target: username,
  found_accounts: [
    { site: 'GitHub', url: `https://github.com/${username}`, status: 'found', category: 'coding' },
    { site: 'Twitter', url: `https://twitter.com/${username}`, status: 'found', category: 'social' },
    { site: 'Instagram', url: `https://instagram.com/${username}`, status: 'found', category: 'social' },
    { site: 'Reddit', url: `https://reddit.com/user/${username}`, status: 'found', category: 'social' },
    { site: 'Pinterest', url: `https://pinterest.com/${username}`, status: 'not_found', category: 'social' },
    { site: 'Spotify', url: `https://open.spotify.com/user/${username}`, status: 'found', category: 'music' },
    { site: 'Medium', url: `https://medium.com/@${username}`, status: 'found', category: 'blogging' },
    { site: 'Telegram', url: `https://t.me/${username}`, status: 'found', category: 'messaging' },
  ],
  metadata: { duration: '2.4s', version: '0.14.0' }
});

const generateMaigretResults = (username: string) => ({
  target: username,
  found_accounts: [
    { site: 'GitHub', url: `https://github.com/${username}`, status: 'found', tags: ['code', 'git'] },
    { site: 'GitLab', url: `https://gitlab.com/${username}`, status: 'found', tags: ['code', 'git'] },
    { site: 'HackTheBox', url: `https://app.hackthebox.com/users/${username}`, status: 'found', tags: ['hacking', 'ctf'] },
    { site: 'TryHackMe', url: `https://tryhackme.com/p/${username}`, status: 'found', tags: ['hacking', 'learning'] },
    { site: 'Twitter', url: `https://twitter.com/${username}`, status: 'found', tags: ['social', 'news'] },
  ],
  metadata: { duration: '5.1s', version: '0.4.4', report_file: 'report.pdf' }
});

const generateNamechkResults = (username: string) => ({
  target: username,
  status: "complete",
  available: ["Facebook", "YouTube", "Blogger"],
  taken: ["Twitter", "Instagram", "GitHub", "Twitch"],
  invalid: ["DeviantArt"]
});

const generateHarvesterResults = (domain: string) => ({
  domain: domain,
  emails: [
    `admin@${domain}`,
    `contact@${domain}`,
    `support@${domain}`,
    `j.doe@${domain}`
  ],
  hosts: [
    `mail.${domain}`,
    `www.${domain}`,
    `vpn.${domain}`,
    `dev.${domain}`
  ],
  ips: ['192.168.1.5', '10.0.0.2', '172.16.0.45']
});

const generateEmailHarvesterResults = (domain: string) => ({
  target_domain: domain,
  search_engines: ["google", "bing", "yahoo"],
  results_count: 5,
  emails: [
    `info@${domain}`,
    `sales@${domain}`,
    `hr@${domain}`,
    `ceo@${domain}`,
    `press@${domain}`
  ]
});

const generateGHuntResults = (email: string) => ({
  email: email,
  profile: {
    name: "Target Name",
    id: "1029384756",
    last_edit: "2024-02-15",
    profile_pic: "https://lh3.googleusercontent.com/example",
    services: ["YouTube", "Maps", "Calendar", "Photos"],
    reviews: [
      { map_id: "ChIJ...", location: "Starbucks, NYC", rating: 5, date: "2 months ago" },
      { map_id: "ChIJ...", location: "Central Park", rating: 4, date: "5 months ago" }
    ]
  },
  technical: {
    gaia_id: "1029384756",
    container: "docker-ghunt-v2"
  }
});

const generateHoleheResults = (email: string) => ({
  target: email,
  websites: [
    { name: "Instagram", exists: true, category: "social" },
    { name: "Twitter", exists: true, category: "social" },
    { name: "Pinterest", exists: false, category: "social" },
    { name: "Spotify", exists: true, category: "entertainment" },
    { name: "Adobe", exists: false, category: "software" },
    { name: "Gravatar", exists: true, category: "misc" }
  ],
  summary: {
    checked: 120,
    found: 4
  }
});

const generatePhoneInfogaResults = (number: string) => ({
  number: number,
  valid: true,
  local_format: "415-555-0100",
  international_format: "+1 415-555-0100",
  country_prefix: "+1",
  country_code: "US",
  country_name: "United States",
  location: "San Francisco, CA",
  carrier: "Verizon Wireless",
  line_type: "Mobile",
  google_search_dorks: [
    `site:facebook.com "${number}"`,
    `site:instagram.com "${number}"`,
    `site:linkedin.com "${number}"`
  ]
});

const generateIgnorantResults = (number: string) => ({
  number: number,
  results: [
    { site: "Snapchat", status: "registered" },
    { site: "Instagram", status: "not_registered" },
    { site: "Microsoft", status: "registered" }
  ]
});

const generatePhotonResults = (url: string) => ({
  target: url,
  urls: 145,
  intel: {
    emails: [`contact@${url.replace('https://', '')}`],
    social_media: [`twitter.com/target`, `facebook.com/target`],
    files: [`report.pdf`, `logo.png`]
  },
  robots: ["/admin", "/private"]
});

const generateMetabigorResults = (query: string) => ({
  query: query,
  result_count: 3,
  data: [
    { ip: "1.1.1.1", org: "Cloudflare", asn: "AS13335" },
    { ip: "8.8.8.8", org: "Google", asn: "AS15169" }
  ]
});

const generateReconNgResults = (domain: string) => ({
  workspace: "default",
  domain: domain,
  results: {
    hosts: 12,
    contacts: 5,
    credentials: 0
  },
  discovered_hosts: [
    { host: `www.${domain}`, ip: "192.168.1.10", region: "US" },
    { host: `mail.${domain}`, ip: "192.168.1.20", region: "US" },
    { host: `dev.${domain}`, ip: "192.168.1.30", region: "DE" }
  ],
  discovered_contacts: [
    { first_name: "John", last_name: "Doe", email: `jdoe@${domain}`, title: "Admin" },
    { first_name: "Jane", last_name: "Smith", email: `jsmith@${domain}`, title: "HR" }
  ]
});

const generateMaltegoResults = (target: string) => ({
  graph_id: "g-872364",
  entities: [
    { type: "maltego.Domain", value: target, weight: 100 },
    { type: "maltego.DNSName", value: `ns1.${target}`, weight: 80 },
    { type: "maltego.MXRecord", value: `mail.${target}`, weight: 80 },
    { type: "maltego.IPv4Address", value: "203.0.113.1", weight: 60 }
  ],
  links: [
    { source: target, target: `ns1.${target}`, label: "NS Record" },
    { source: target, target: `mail.${target}`, label: "MX Record" },
    { source: `mail.${target}`, target: "203.0.113.1", label: "A Record" }
  ]
});

const generateOsintgramResults = (username: string) => ({
  target: username,
  profile: {
    id: "123456789",
    username: username,
    full_name: "Target User",
    biography: "Living the life | Tech Enthusiast",
    followers: 1253,
    following: 450,
    is_private: false,
    is_verified: false
  },
  recent_posts: [
    { id: "p1", caption: "Coffee time", location: "Blue Bottle", likes: 120, comments: 5 },
    { id: "p2", caption: "New setup", location: "Home", likes: 240, comments: 12 }
  ],
  analyzed_emails: [`contact.${username}@gmail.com`]
});

const generateTigramResults = (username: string) => ({
  username: username,
  id: 987654321,
  first_name: "John",
  last_name: "Doe",
  photo: true,
  last_seen: "recently",
  groups: ["Tech Talk", "Kali Linux Users"]
});

const generateSocialAnalyzerResults = (username: string) => ({
  target: username,
  analysis: {
    likely_gender: "male",
    likely_location: "USA",
    interests: ["technology", "coding", "security"]
  },
  profiles_found: 12,
  top_matches: [
    { site: "Twitter", confidence: 99 },
    { site: "GitHub", confidence: 99 },
    { site: "LinkedIn", confidence: 85 }
  ]
});

const generateSnusbaseResults = (term: string) => ({
  search_term: term,
  found: 2,
  results: [
    {
      database: "Collection #1",
      email: term.includes('@') ? term : `${term}@email.com`,
      password_hash: "5f4dcc3b5aa765d61d8327deb882cf99",
      leak_date: "2019-01-01"
    },
    {
      database: "Verifications.io",
      email: term.includes('@') ? term : `${term}@email.com`,
      phone: "1234567890",
      leak_date: "2019-02-25"
    }
  ]
});

const generateAhmiaResults = (query: string) => ({
  query: query,
  total_hits: 15,
  results: [
    { title: "Secure Drop", url: "http://secrdrop5wyphb5x.onion", snippet: "Securely share documents...", timestamp: "2d ago" },
    { title: "Hidden Wiki", url: "http://zqktlwi4fecvo6ri.onion", snippet: "The Uncensored Hidden Wiki...", timestamp: "1d ago" },
    { title: "Passport Service", url: "http://passpt34dwq.onion", snippet: "Fast passport processing...", timestamp: "5d ago" }
  ]
});

const generateDarkdumpResults = (query: string) => ({
  query: query,
  sources: ["Pastebin", "DeepPaste", "0day"],
  matches: [
    { source: "Pastebin", url: "https://pastebin.com/raw/xxxx", snippet: "Database dump 2024..." },
    { source: "DeepPaste", url: "http://deepxxxx.onion", snippet: "Leaked credentials..." }
  ]
});

const generatePublicRecordsResults = (name: string, location?: string) => ({
  search: { name, location },
  matches: [
    {
      name: "John Doe",
      age: 34,
      location: "New York, NY",
      relatives: ["Jane Doe", "Bob Doe"],
      phone: "(212) 555-0199"
    },
    {
      name: "John A. Doe",
      age: 56,
      location: "Buffalo, NY",
      relatives: ["Alice Doe"],
      phone: "(716) 555-0122"
    }
  ]
});

const generateIntelXResults = (selector: string) => ({
  selector: selector,
  id: "search-uuid-1234",
  records_found: 18,
  buckets: [
    { name: "Pastes", count: 12 },
    { name: "Darknet", count: 4 },
    { name: "Leaks", count: 2 }
  ],
  preview: [
    { date: "2023-11-12", source: "Pastebin", data: "Email: user@example.com..." },
    { date: "2024-01-05", source: "RaidForums", data: "Database leak..." }
  ]
});

const generateIpGeoResults = (ip: string) => ({
  query: ip,
  status: "success",
  country: "United States",
  countryCode: "US",
  region: "CA",
  regionName: "California",
  city: "Mountain View",
  zip: "94043",
  lat: 37.4223,
  lon: -122.085,
  timezone: "America/Los_Angeles",
  isp: "Google LLC",
  org: "Google Public DNS",
  as: "AS15169 Google LLC",
  location: { lat: 37.4223, lon: -122.085 }
});

const generateAddressResults = (address: string) => {
  // Simple mock: if it contains "New York" return NY coords, else return random US coord
  const isNY = address.toLowerCase().includes('new york');
  const lat = isNY ? 40.7128 : 34.0522;
  const lon = isNY ? -74.0060 : -118.2437;
  
  return {
    query: address,
    matches: [
      {
        display_name: isNY ? "New York, USA" : "Los Angeles, CA, USA",
        lat: lat,
        lon: lon,
        type: "city",
        importance: 0.9
      }
    ],
    location: { lat, lon }
  };
};

const generateHostnameResults = (hostname: string) => {
  // Mock logic: generate a somewhat random location based on string length
  // In reality this would be a DNS resolution + GeoIP
  const lat = 40 + (hostname.length % 10);
  const lon = -70 - (hostname.length % 20);
  
  return {
    query: hostname,
    status: "success",
    ip: "93.184.216.34", // Example IP for example.com
    country: "United States",
    countryCode: "US",
    region: "MA",
    city: "Boston",
    org: "Edgecast Inc",
    location: { lat, lon }
  };
};

class MCPClientService {
  private isConnected: boolean = false;
  private executionHistory: ExecutionResult[] = [];

  constructor() {
    // Populate with some mock history for demonstration
    this.executionHistory = [
      {
        id: "mock-1",
        toolId: "sherlock",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        status: "completed",
        input: { username: "jdoe123" },
        output: generateSherlockResults("jdoe123"),
        logs: ["[SUCCESS] Mock execution from history"]
      },
      {
        id: "mock-2",
        toolId: "haveibeenpwned",
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        status: "completed",
        input: { email: "jdoe123@example.com" },
        output: { email: "jdoe123@example.com", breaches: [{ name: "Adobe", date: "2013" }] },
        logs: ["[SUCCESS] Mock execution from history"]
      },
      {
        id: "mock-3",
        toolId: "ip_geolocation",
        timestamp: new Date(Date.now() - 900000).toISOString(),
        status: "completed",
        input: { ip: "8.8.8.8" },
        output: generateIpGeoResults("8.8.8.8"),
        logs: ["[SUCCESS] GeoIP lookup completed"]
      }
    ];
  }

  async connect(): Promise<boolean> {
    const config = settingsService.getConfig();
    const url = config.mcpServerUrl;
    
    console.log(`Connecting to MCP server at ${url}...`);
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 800));
    this.isConnected = true;
    return true;
  }

  getExecutionHistory(): ExecutionResult[] {
    return this.executionHistory;
  }

  clearHistory() {
    this.executionHistory = [];
  }

  async executeTool(toolId: string, params: Record<string, any>): Promise<ExecutionResult> {
    const executionId = crypto.randomUUID();
    const startTime = new Date().toISOString();

    console.log(`Executing tool: ${toolId} with params:`, params);

    const logs = [
      `[INFO] Starting ${toolId} execution...`,
      `[INFO] Parameters: ${JSON.stringify(params)}`,
      `[INFO] Connecting to Kali API server...`,
    ];

    let result: ExecutionResult;

    try {
      // Map tool IDs to API endpoints and parameters
      let endpoint = '';
      let requestData: any = {};

      switch (toolId) {
        // --- Username ---
        case 'sherlock':
          endpoint = '/api/osint/sherlock';
          requestData = { username: params.username, additional_args: params.additional_args || '' };
          break;
        case 'whatsmyname':
          endpoint = '/api/osint/whatsmyname';
          requestData = { username: params.username, additional_args: params.additional_args || '' };
          break;
        case 'maigret':
          endpoint = '/api/osint/maigret';
          requestData = { username: params.username, additional_args: params.additional_args || '' };
          break;
        case 'namechk':
          endpoint = '/api/osint/namechk';
          requestData = { username: params.username };
          break;

        // --- Email ---
        case 'theharvester':
          endpoint = '/api/osint/theharvester';
          requestData = {
            domain: params.domain,
            sources: params.sources || 'all',
            additional_args: params.additional_args || ''
          };
          break;
        case 'emailharvester':
          endpoint = '/api/osint/emailharvester';
          requestData = { domain: params.domain, limit: params.limit || 100 };
          break;
        case 'ghunt':
          endpoint = '/api/osint/ghunt';
          requestData = { email: params.email, additional_args: params.additional_args || '' };
          break;
        case 'holehe':
          endpoint = '/api/osint/holehe';
          requestData = { email: params.email, additional_args: params.additional_args || '' };
          break;

        // --- Phone ---
        case 'phoneinfoga':
          endpoint = '/api/osint/phoneinfoga';
          requestData = { phone: params.number, additional_args: params.additional_args || '' };
          break;
        case 'ignorant':
          endpoint = '/api/osint/ignorant';
          requestData = { phone: params.number };
          break;

        // --- Search ---
        case 'photon':
          endpoint = '/api/osint/photon';
          requestData = { url: params.url, additional_args: params.additional_args || '' };
          break;
        case 'metabigor':
          endpoint = '/api/osint/metabigor';
          requestData = {
            query: params.query,
            module: params.module || '',
            additional_args: params.additional_args || ''
          };
          break;

        // --- Social ---
        case 'twint':
          endpoint = '/api/osint/twint';
          requestData = {
            username: params.username,
            search: params.search || '',
            additional_args: params.additional_args || ''
          };
          break;
        case 'osintgram':
          endpoint = '/api/osint/osintgram';
          requestData = {
            username: params.username,
            command: params.command || 'info',
            additional_args: params.additional_args || ''
          };
          break;
        case 'tigram':
          endpoint = '/api/osint/tigram';
          requestData = { target: params.username, additional_args: params.additional_args || '' };
          break;
        case 'instalooter':
          endpoint = '/api/osint/instalooter';
          requestData = {
            target: params.target,
            output_dir: params.output_dir || '/tmp/instalooter',
            additional_args: params.additional_args || ''
          };
          break;
        case 'social_analyzer':
          endpoint = '/api/osint/socialanalyzer';
          requestData = { username: params.username, additional_args: params.additional_args || '' };
          break;
        case 'profiler':
          endpoint = '/api/osint/profiler';
          requestData = { name: params.username, additional_args: params.additional_args || '' };
          break;

        // --- Breach ---
        case 'haveibeenpwned':
          endpoint = '/api/osint/hibp';
          requestData = { email: params.email, username: params.username };
          break;
        case 'snusbase':
          // Snusbase not implemented in kali_server.py, use mock
          throw new Error('Snusbase tool not available on current Kali server');

        // --- Dark Web ---
        case 'onionsearch':
        case 'ahmia':
        case 'memex':
        case 'darkdump':
          // Dark web tools not implemented in kali_server.py, use mock
          throw new Error('Dark web tools not available on current Kali server');

        // --- Public Records ---
        case 'true_people_search':
        case 'intelx':
          // Public records tools not implemented in kali_server.py, use mock
          throw new Error('Public records tools not available on current Kali server');

        // --- Automation ---
        case 'spiderfoot':
          endpoint = '/api/osint/spiderfoot';
          requestData = {
            target: params.target,
            modules: params.modules || '',
            additional_args: params.additional_args || ''
          };
          break;
        case 'recon-ng':
          endpoint = '/api/osint/reconng';
          requestData = {
            domain: params.domain,
            module: params.module || '',
            additional_args: params.additional_args || ''
          };
          break;
        case 'maltego':
        case 'datasploit':
          // These tools not implemented in kali_server.py, use mock
          throw new Error(`${toolId} tool not available on current Kali server`);

        // --- Location ---
        case 'ip_geolocation':
        case 'address_lookup':
        case 'hostname_lookup':
          // Location tools not implemented in kali_server.py, use mock
          throw new Error('Location tools not available on current Kali server');

        default:
          throw new Error(`Tool ${toolId} not supported`);
      }

      // Make the API request
      console.log(`Making API request to: ${KALI_API_BASE}${endpoint}`);
      const response = await fetch(`${KALI_API_BASE}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(`API request failed: ${response.status} ${response.statusText} - ${errorData.error || 'Unknown error'}`);
      }

      const apiResponse = await response.json();
      logs.push(`[SUCCESS] API request completed`);

      // Parse the response based on the API structure
      let output = apiResponse;
      if (apiResponse.stdout && apiResponse.stderr) {
        // Raw command output from kali_server.py
        output = {
          stdout: apiResponse.stdout,
          stderr: apiResponse.stderr,
          return_code: apiResponse.return_code,
          success: apiResponse.success,
          timed_out: apiResponse.timed_out,
          partial_results: apiResponse.partial_results
        };
        logs.push(`[INFO] Command executed with return code: ${apiResponse.return_code}`);
        if (apiResponse.timed_out) {
          logs.push(`[WARN] Command timed out after ${apiResponse.timeout || 'unknown'} seconds`);
        }
      }

      result = {
        id: executionId,
        toolId,
        timestamp: startTime,
        status: 'completed',
        input: params,
        output,
        logs
      };

    } catch (e: any) {
      console.error(`Tool execution failed for ${toolId}:`, e);

      // Check if server is available, fallback to mock if not
      if (e.message.includes('fetch') || e.message.includes('NetworkError')) {
        logs.push(`[WARN] Kali API server not available, falling back to mock data`);
        console.log('Server not available, using mock data');

        // Fallback to mock data
        try {
          const mockResult = await this.executeMockTool(toolId, params);
          result = {
            id: executionId,
            toolId,
            timestamp: startTime,
            status: 'completed',
            input: params,
            output: mockResult.output,
            logs: [...logs, ...mockResult.logs]
          };
        } catch (mockError) {
          result = {
            id: executionId,
            toolId,
            timestamp: startTime,
            status: 'failed',
            input: params,
            error: `Server unavailable and mock failed: ${e.message}`,
            logs: [...logs, `[ERROR] ${e.message}`]
          };
        }
      } else {
        result = {
          id: executionId,
          toolId,
          timestamp: startTime,
          status: 'failed',
          input: params,
          error: e.message,
          logs: [...logs, `[ERROR] ${e.message}`]
        };
      }
    }

    this.executionHistory.unshift(result);
    return result;
  }

  // Fallback mock method for when server is unavailable
  private async executeMockTool(toolId: string, params: Record<string, any>): Promise<{ output: any, logs: string[] }> {
    // Simulate processing time
    const delay = Math.floor(Math.random() * 2000) + 1000;
    await new Promise(resolve => setTimeout(resolve, delay));

    let output = {};
    const logs = [`[MOCK] Using simulated results (server unavailable)`];

    switch (toolId) {
      case 'sherlock':
      case 'whatsmyname':
        output = generateSherlockResults(params.username);
        logs.push(`[MOCK] Found 7 accounts for ${params.username}`);
        break;
      case 'maigret':
        output = generateMaigretResults(params.username);
        logs.push(`[MOCK] Found 5 accounts for ${params.username}`);
        break;
      case 'theharvester':
        output = generateHarvesterResults(params.domain);
        logs.push(`[MOCK] Harvester completed. Found 4 emails, 4 hosts.`);
        break;
      case 'holehe':
        output = generateHoleheResults(params.email);
        logs.push(`[MOCK] Email registered on 4 platforms.`);
        break;
      case 'phoneinfoga':
        output = generatePhoneInfogaResults(params.number || params.phone);
        logs.push(`[MOCK] Phone number validated and located.`);
        break;
      case 'spiderfoot':
        output = { target: params.target, modules: 15, alerts: 3 };
        logs.push(`[MOCK] SpiderFoot scan simulated.`);
        break;
      case 'recon-ng':
        output = generateReconNgResults(params.domain);
        logs.push(`[MOCK] Recon-ng simulation completed.`);
        break;
      case 'osintgram':
        output = generateOsintgramResults(params.username);
        logs.push(`[MOCK] Instagram profile data simulated.`);
        break;
      case 'haveibeenpwned':
        output = { email: params.email, breaches: [{ name: "Adobe", date: "2013-10-04" }] };
        logs.push(`[MOCK] HIBP check simulated.`);
        break;
      default:
        output = { message: `Mock results for ${toolId}`, params };
        logs.push(`[MOCK] Generic simulation completed.`);
    }

    return { output, logs };
  }

  getToolDefinition(toolId: string): ToolDefinition | undefined {
    // In a real app, this would fetch from the server
    return undefined; 
  }
}

export const mcpClient = new MCPClientService();
