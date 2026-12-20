/**
 * Full AI value-chain research — public list prices checked Dec 18, 2026.
 * Do not invent numbers; use display / "not public" / "not listed" when avg is null.
 */

export type PriceValue = number | readonly [number, number];

export type ResearchProduct = {
  id: string;
  name: string;
  shortLabel: string;
  vendor: string;
  unit: string;
  avgPricePerUnit: number | null;
  display: string | null;
  source: string;
  checked: string;
  prices?: Record<string, PriceValue>;
  note?: string;
};

export type ResearchLayer = {
  id: string;
  order: number;
  name: string;
  shortLabel: string;
  metric: string;
  unit: string;
  providers: readonly string[];
  features: readonly string[];
  products: readonly ResearchProduct[];
  summary: readonly {
    label: string;
    shortLabel: string;
    value: number | readonly [number, number];
    unit: string;
    members?: Record<string, number>;
  }[];
  subTier?: {
    id: string;
    name: string;
    shortLabel: string;
    providers: readonly string[];
    products: readonly ResearchProduct[];
  };
};

export type MarkupEstimate = {
  id: string;
  label: string;
  estimate: boolean;
  from?: { layer: string; value: number; unit: string };
  to?: { layer: string; value: number; unit: string };
  ratio: number | null;
  note: string;
};

export const VALUE_CHAIN_RESEARCH = {
  title: 'AI value chain: products, billing metrics and average price per unit',
  checked: '2026-12-18',
  currency: 'USD',
  method:
    'Averages are unweighted means of public list prices across the providers named. Multi-GPU instance prices are divided by GPU count. "not public" or "not listed" means no public price was found.',
  layers: [
    {
      id: 'hyperscalers',
      order: 1,
      name: 'Hyperscalers & Neoclouds',
      shortLabel: 'HYPERSCALERS',
      metric: 'GPU-hour (also GB-month storage, GB egress)',
      unit: 'GPU-hour',
      providers: ['Nebius', 'AWS', 'GCP', 'Azure', 'CoreWeave', 'Lambda'],
      features: [
        'On-demand GPU instances',
        'Reserved / committed capacity',
        'Spot / preemptible GPUs',
        'Object, file and block storage',
        'Networking and egress',
      ],
      products: [
        {
          id: 'h100-od',
          name: 'NVIDIA H100 on-demand',
          shortLabel: 'H100 on-demand',
          vendor: 'Nebius, Lambda, AWS, CoreWeave, GCP, Azure',
          unit: '$/GPU-hour',
          avgPricePerUnit: 7.898,
          display: null,
          source: 'https://nebius.com/prices',
          checked: '2026-12-18',
          prices: {
            Nebius: 4.5,
            'Lambda (8x)': 4.59,
            'AWS p5.48xlarge /8': 6.88,
            'CoreWeave HGX H100 /8': 8.07,
            'GCP a3-highgpu-8g /8': 11.061,
            'Azure ND96isr H100 v5 /8': 12.29,
          },
          note: 'Mean of 6 providers. Multi-GPU instance prices divided by GPU count. AWS/GCP/Azure = US East / Iowa.',
        },
        {
          id: 'h200-od',
          name: 'NVIDIA H200 on-demand',
          shortLabel: 'H200 on-demand',
          vendor: 'Nebius, AWS, CoreWeave, GCP, Azure',
          unit: '$/GPU-hour',
          avgPricePerUnit: 8.531,
          display: null,
          source: 'https://nebius.com/prices',
          checked: '2026-12-18',
          prices: {
            Nebius: 5.4,
            'AWS p5e.48xlarge /8': 7.912,
            'CoreWeave HGX H200 /8': 8.14,
            'GCP a3-ultragpu-8g /8': 10.601,
            'Azure ND96isr H200 v5 /8': 10.6,
          },
          note: 'Mean of 5 providers. Lambda does not list H200 on its pricing page.',
        },
        {
          id: 'b200-od',
          name: 'NVIDIA B200 on-demand',
          shortLabel: 'B200 on-demand',
          vendor: 'Lambda, Nebius, AWS, CoreWeave',
          unit: '$/GPU-hour',
          avgPricePerUnit: 11.203,
          display: null,
          source: 'https://nebius.com/prices',
          checked: '2026-12-18',
          prices: {
            'Lambda (8x)': 7.69,
            Nebius: 8.5,
            'AWS p6-b200.48xlarge /8': 14.242,
            'CoreWeave HGX B200 /8': 14.38,
          },
          note: 'Mean of 4 providers. GCP shows no on-demand B200 price (N/A); GCP DWS Flex-start B200 is $8.06/GPU-hr. Azure lists GB200 NVL72 (4 GPUs, $108.16/instance = $27.04/GPU-hr), not HGX B200.',
        },
        {
          id: 'l40s-od',
          name: 'NVIDIA L40S on-demand',
          shortLabel: 'L40S on-demand',
          vendor: 'Nebius, AWS, CoreWeave',
          unit: '$/GPU-hour',
          avgPricePerUnit: 2.237,
          display: null,
          source: 'https://nebius.com/prices',
          checked: '2026-12-18',
          prices: {
            'Nebius L40S Intel, from': 1.55,
            'AWS g6e.xlarge': 1.861,
            'CoreWeave L40S /8': 3.3,
          },
          note: 'Mean of 3 providers.',
        },
        {
          id: 'h100-spot',
          name: 'NVIDIA H100 spot / preemptible',
          shortLabel: 'H100 spot',
          vendor: 'Nebius, Azure, CoreWeave, GCP',
          unit: '$/GPU-hour',
          avgPricePerUnit: 3.107,
          display: null,
          source: 'https://nebius.com/prices',
          checked: '2026-12-18',
          prices: {
            'Nebius preemptible, from': 0.79,
            'Azure ND96isr H100 v5 Spot /8': 2.271,
            'CoreWeave /8': 2.78,
            'GCP /8': 6.588,
          },
          note: 'Mean of 4 providers. Nebius spot is dynamic (from price).',
        },
        {
          id: 'h100-commit',
          name: 'NVIDIA H100 reserved / committed',
          shortLabel: 'H100 reserved',
          vendor: 'AWS, GCP, Azure',
          unit: '$/GPU-hour',
          avgPricePerUnit: null,
          display: 'terms vary',
          source:
            'https://aws.amazon.com/ec2/pricing/on-demand/ (figures from AWS public price list https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonEC2/current/us-east-1/index.json, US East N. Virginia, Linux shared)',
          checked: '2026-12-18',
          prices: {
            'AWS 3-yr No Upfront': 2.972,
            'GCP 1-yr CUD': 7.673,
            'GCP 3-yr CUD': 4.858,
            'Azure 1-yr reservation': 7.866,
          },
          note: 'Terms differ, so no single average. AWS 3-yr No Upfront standard RI $2.97; GCP 1-yr resource CUD $7.67, 3-yr $4.86; Azure 1-yr reservation $7.87. Nebius, CoreWeave and Lambda reserved: contact sales (CoreWeave: up to 60% off on-demand).',
        },
        {
          id: 'obj-storage',
          name: 'Object storage, standard/hot tier',
          shortLabel: 'Object storage',
          vendor: 'Nebius, AWS S3, CoreWeave',
          unit: '$/GB-month',
          avgPricePerUnit: 0.033,
          display: null,
          source:
            'https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3/current/us-east-1/index.json',
          checked: '2026-12-18',
          prices: {
            'Nebius Standard': 0.0147,
            'AWS S3 Standard (first 50 TB)': 0.023,
            'CoreWeave AI Object Storage Hot': 0.06,
          },
          note: 'Mean of 3. Nebius GiB; CoreWeave GB = GiB.',
        },
        {
          id: 'egress',
          name: 'Internet egress',
          shortLabel: 'Egress',
          vendor: 'Nebius, CoreWeave, AWS',
          unit: '$/GB',
          avgPricePerUnit: 0.035,
          display: null,
          source:
            'https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AWSDataTransfer/current/index.json',
          checked: '2026-12-18',
          prices: {
            'Nebius object storage Standard': 0.015,
            CoreWeave: 0.0,
            'AWS (first 10 TB)': 0.09,
          },
          note: 'Mean of 3. Nebius: standard object storage egress $0.015/GiB (cloud networking egress free). CoreWeave: free. AWS: $0.09/GB first 10 TB.',
        },
      ],
      summary: [
        {
          label: 'Avg H100 on-demand',
          shortLabel: 'H100 ~$7.90/GPU-hr',
          value: 7.898,
          unit: '$/GPU-hour',
        },
        {
          label: 'Avg H200 on-demand',
          shortLabel: 'H200 ~$8.53/GPU-hr',
          value: 8.531,
          unit: '$/GPU-hour',
        },
        {
          label: 'Avg B200 on-demand',
          shortLabel: 'B200 ~$11.20/GPU-hr',
          value: 11.203,
          unit: '$/GPU-hour',
        },
        {
          label: 'Avg H100 spot',
          shortLabel: 'H100 spot ~$3.11/GPU-hr',
          value: 3.107,
          unit: '$/GPU-hour',
        },
        {
          label: 'Avg object storage',
          shortLabel: 'Storage ~$0.033/GB-mo',
          value: 0.033,
          unit: '$/GB-month',
        },
      ],
    },
    {
      id: 'inference',
      order: 2,
      name: 'Inference Platforms',
      shortLabel: 'INFERENCE',
      metric: '1M input / output tokens; GPU-hour for dedicated deployments',
      unit: '1M tokens',
      providers: ['Baseten', 'Together AI', 'Fireworks', 'Nebius Token Factory'],
      features: [
        'Serverless open-model APIs',
        'Dedicated deployments',
        'Batch / spot / flex modes',
        'Prompt caching',
        'Fine-tuning',
      ],
      products: [
        {
          id: 'deepseek-flash-in',
          name: 'DeepSeek V4.1 Flash, input',
          shortLabel: 'DeepSeek input',
          vendor: 'Together AI, Fireworks, Baseten, Nebius Token Factory',
          unit: '$/1M input tokens',
          avgPricePerUnit: 0.3,
          display: null,
          source: 'https://docs.together.ai/docs/serverless-models',
          checked: '2026-12-18',
          prices: {
            'Together AI': 0.3,
            Fireworks: 0.3,
            Baseten: 0.3,
            'Nebius Token Factory': 0.3,
          },
          note: 'Same list price at all 4 providers.',
        },
        {
          id: 'deepseek-flash-out',
          name: 'DeepSeek V4.1 Flash, output',
          shortLabel: 'DeepSeek output',
          vendor: 'Together AI, Fireworks, Baseten, Nebius Token Factory',
          unit: '$/1M output tokens',
          avgPricePerUnit: 1.2,
          display: null,
          source: 'https://docs.together.ai/docs/serverless-models',
          checked: '2026-12-18',
          prices: {
            'Together AI': 1.2,
            Fireworks: 1.2,
            Baseten: 1.2,
            'Nebius Token Factory': 1.2,
          },
          note: 'Same list price at all 4 providers.',
        },
        {
          id: 'llama70b',
          name: 'Llama 3.3 70B serverless',
          shortLabel: 'Llama 70B',
          vendor: 'Together, Fireworks, Baseten, Nebius TF',
          unit: '$/1M tokens',
          avgPricePerUnit: null,
          display: 'not listed',
          source: 'https://docs.fireworks.ai/serverless/pricing',
          checked: '2026-12-18',
          note: 'Not listed by name on any of the 4 serverless catalogs checked. Fireworks prices unlisted models over 16B parameters at $0.90 per 1M tokens (input and output alike).',
        },
        {
          id: 'qwen',
          name: 'Qwen, serverless',
          shortLabel: 'Qwen',
          vendor: 'Nebius TF, Together AI, Fireworks',
          unit: '$/1M tokens',
          avgPricePerUnit: null,
          display: 'varies by model',
          source: 'https://tokenfactory.nebius.com/model-catalog.md',
          checked: '2026-12-18',
          prices: {
            'Nebius Qwen3-30B-A3B': [0.1, 0.3],
            'Nebius Qwen3.8-27B': [0.45, 3.0],
            'Together Qwen3.5 9B': [0.17, 0.25],
            'Fireworks Qwen 4 Max': [1.5, 4.5],
            'Fireworks Qwen 3.8 Max': [2.0, 6.0],
          },
          note: 'Different Qwen versions per provider, so no average. Nebius: Qwen3-30B-A3B $0.10 in / $0.30 out, Qwen3.8-27B $0.45 / $3.00. Together: Qwen3.5 9B $0.17 / $0.25. Fireworks: Qwen 4 Max $1.50 / $4.50, Qwen 3.8 Max $2.00 / $6.00.',
        },
        {
          id: 'ded-h100',
          name: 'Dedicated deployment, H100',
          shortLabel: 'Dedicated H100',
          vendor: 'Together AI, Baseten, Fireworks',
          unit: '$/GPU-hour',
          avgPricePerUnit: 6.663,
          display: null,
          source: 'https://www.baseten.co/pricing/',
          checked: '2026-12-18',
          prices: {
            'Together AI': 5.49,
            Baseten: 6.5,
            Fireworks: 8.0,
          },
          note: 'Mean of 3. Baseten bills per minute ($0.10833/min). Fireworks bills per GPU-second ($0.134/min). Nebius Token Factory dedicated endpoints: per GPU-hour, per-minute billing, rate not public.',
        },
        {
          id: 'ded-b200',
          name: 'Dedicated deployment, B200',
          shortLabel: 'Dedicated B200',
          vendor: 'Together AI, Baseten, Fireworks',
          unit: '$/GPU-hour',
          avgPricePerUnit: 10.757,
          display: null,
          source: 'https://www.baseten.co/pricing/',
          checked: '2026-12-18',
          prices: {
            'Together AI': 9.29,
            Baseten: 9.98,
            Fireworks: 13.0,
          },
          note: 'Mean of 3.',
        },
      ],
      subTier: {
        id: 'frontier-apis',
        name: 'Frontier model APIs',
        shortLabel: 'FRONTIER APIs',
        providers: ['OpenAI', 'Anthropic', 'xAI'],
        products: [
          {
            id: 'flag-in',
            name: 'Frontier flagship, input',
            shortLabel: 'Flagship input',
            vendor: 'OpenAI gpt-6.3-astra, Anthropic Claude Fable 5.2',
            unit: '$/1M input tokens',
            avgPricePerUnit: 8.0,
            display: null,
            source: 'https://developers.openai.com/api/docs/pricing',
            checked: '2026-12-18',
            prices: {
              'OpenAI gpt-6.3-astra': 8.0,
              'Anthropic Fable 5.2': 8.0,
            },
            note: 'Both flagships list $8 in / $40 out.',
          },
          {
            id: 'flag-out',
            name: 'Frontier flagship, output',
            shortLabel: 'Flagship output',
            vendor: 'OpenAI gpt-6.3-astra, Anthropic Claude Fable 5.2',
            unit: '$/1M output tokens',
            avgPricePerUnit: 40.0,
            display: null,
            source: 'https://www.anthropic.com/pricing',
            checked: '2026-12-18',
            prices: {
              'OpenAI gpt-6.3-astra': 40.0,
              'Anthropic Fable 5.2': 40.0,
            },
          },
          {
            id: 'frontier-all',
            name: 'Frontier APIs, all listed models',
            shortLabel: 'Frontier APIs',
            vendor: 'OpenAI, Anthropic, xAI',
            unit: '$/1M tokens',
            avgPricePerUnit: null,
            display: '$0.10–$8 in / $0.50–$40 out',
            source: 'https://docs.x.ai/docs/pricing',
            checked: '2026-12-18',
            prices: {
              'OpenAI gpt-6.3-astra (short context)': [8.0, 40.0],
              'Anthropic Claude Fable 5.2': [8.0, 40.0],
              'Anthropic Claude Opus 5.5': [4.0, 20.0],
              'OpenAI gpt-6.2-sol': [2.0, 10.0],
              'Anthropic Claude Sonnet 5.5': [2.0, 10.0],
              'xAI grok-4.7': [2.0, 6.0],
              'OpenAI gpt-6-luna': [0.1, 0.5],
              'Anthropic Claude Haiku 5.5 (<=100K)': [0.1, 0.5],
            },
            note: 'Input / output per 1M tokens.',
          },
        ],
      },
      summary: [
        {
          label: 'DeepSeek V4.1 Flash input',
          shortLabel: '$0.30/1M input',
          value: 0.3,
          unit: '$/1M input tokens',
        },
        {
          label: 'DeepSeek V4.1 Flash output',
          shortLabel: '$1.20/1M output',
          value: 1.2,
          unit: '$/1M output tokens',
        },
        {
          label: 'Avg dedicated H100',
          shortLabel: 'Dedicated H100 ~$6.66/GPU-hr',
          value: 6.663,
          unit: '$/GPU-hour',
        },
        {
          label: 'Frontier flagship input / output',
          shortLabel: 'Flagship $8 / $40 per 1M',
          value: [8.0, 40.0],
          unit: '$/1M tokens',
        },
      ],
    },
    {
      id: 'ai-applications',
      order: 3,
      name: 'AI Applications',
      shortLabel: 'AI APPS',
      metric: 'Seat-month (also 1K requests, credits, ACUs)',
      unit: 'seat-month',
      providers: [
        'Perplexity',
        'Cursor (Grok Build)',
        'OpenAI ChatGPT',
        'Microsoft Copilot',
        'Cognition Devin',
      ],
      features: [
        'Individual subscriptions',
        'Team and enterprise seats',
        'Usage credits and on-demand top-ups',
        'Search / agent APIs',
        'Agent compute units',
      ],
      products: [
        {
          id: 'pplx-pro',
          name: 'Perplexity Pro',
          shortLabel: 'Perplexity Pro',
          vendor: 'Perplexity',
          unit: '$/month',
          avgPricePerUnit: 17,
          display: null,
          source:
            'https://www.perplexity.ai/hub/pricing (live site returned 403 to fetch; read from Internet Archive snapshot of Dec 18, 2026: https://web.archive.org/web/20261218114520/https://www.perplexity.ai/hub/pricing)',
          checked: '2026-12-18',
          note: 'Shown as $17/month when billed annually ($204/yr). Monthly-billing price not visible in the snapshot.',
        },
        {
          id: 'pplx-max',
          name: 'Perplexity Max',
          shortLabel: 'Perplexity Max',
          vendor: 'Perplexity',
          unit: '$/month',
          avgPricePerUnit: 167,
          display: null,
          source:
            'https://www.perplexity.ai/hub/pricing (live site returned 403 to fetch; read from Internet Archive snapshot of Dec 18, 2026: https://web.archive.org/web/20261218114520/https://www.perplexity.ai/hub/pricing)',
          checked: '2026-12-18',
          note: 'Shown as $167/month when billed annually; includes 10,000 monthly credits.',
        },
        {
          id: 'pplx-ent-pro',
          name: 'Perplexity Enterprise Pro',
          shortLabel: 'Ent Pro seat',
          vendor: 'Perplexity',
          unit: '$/seat/month',
          avgPricePerUnit: 40,
          display: null,
          source:
            'https://www.perplexity.ai/help-center/en/articles/10352986-enterprise-pricing-and-billing-frequently-asked-questions (read from Internet Archive snapshot of Nov 8, 2026)',
          checked: '2026-12-18',
          note: '$400/seat/yr.',
        },
        {
          id: 'pplx-ent-max',
          name: 'Perplexity Enterprise Max',
          shortLabel: 'Ent Max seat',
          vendor: 'Perplexity',
          unit: '$/seat/month',
          avgPricePerUnit: 325,
          display: null,
          source:
            'https://www.perplexity.ai/help-center/en/articles/10352986-enterprise-pricing-and-billing-frequently-asked-questions (read from Internet Archive snapshot of Nov 8, 2026)',
          checked: '2026-12-18',
          note: '$3,250/seat/yr.',
        },
        {
          id: 'cursor',
          name: 'Cursor, now Grok Build',
          shortLabel: 'Grok Build seat',
          vendor: 'Cursor / SpaceXAI',
          unit: '$/seat/month',
          avgPricePerUnit: null,
          display: '$8–$200/mo',
          source:
            'https://cursor.com/help/account-and-billing/pricing (redirects to https://docs.grok.com/build/agents-window/help/account-and-billing/pricing)',
          checked: '2026-12-18',
          prices: {
            Plus: 8,
            Premium: 30,
            Super: 100,
            Ultra: 200,
            'Legacy Pro': 20,
            'Legacy Teams Standard': 40,
          },
          note: 'cursor.com/pricing redirects to Grok Build. Plus $8, Premium $30, Super $100, Ultra $200 per month. Teams $30, $100 or $200 per seat/mo. Legacy Cursor Pro $20/mo and Teams Standard $40/user/mo only for existing subscribers.',
        },
        {
          id: 'chatgpt',
          name: 'ChatGPT individual plans',
          shortLabel: 'ChatGPT Plus',
          vendor: 'OpenAI',
          unit: '$/month',
          avgPricePerUnit: 20,
          display: null,
          source: 'https://chatgpt.com/pricing',
          checked: '2026-12-18',
          prices: {
            Go: 8,
            Plus: 20,
            Pro: 100,
          },
          note: 'Go $8, Plus $20, Pro $100 per month.',
        },
        {
          id: 'chatgpt-biz',
          name: 'ChatGPT Business',
          shortLabel: 'ChatGPT Business',
          vendor: 'OpenAI',
          unit: '$/seat/month',
          avgPricePerUnit: 20,
          display: null,
          source: 'https://openai.com/api/pricing/ (redirects to ChatGPT Business pricing)',
          checked: '2026-12-18',
          prices: {
            'Standard annual': 20,
            'Standard monthly': 25,
            'Premium annual': 100,
          },
          note: 'Standard seat $20/month billed annually ($25 monthly); Premium seat $100 annual ($125 monthly). Enterprise: custom pricing.',
        },
        {
          id: 'copilot',
          name: 'Microsoft 365 Copilot Business',
          shortLabel: 'Copilot seat',
          vendor: 'Microsoft',
          unit: '$/user/month',
          avgPricePerUnit: 18,
          display: null,
          source: 'https://www.microsoft.com/en-us/microsoft-365-copilot/business',
          checked: '2026-12-18',
          note: 'Paid yearly; promotional price, originally from $21.',
        },
        {
          id: 'devin',
          name: 'Devin (Cognition) individual plans',
          shortLabel: 'Devin Pro',
          vendor: 'Cognition',
          unit: '$/month',
          avgPricePerUnit: 20,
          display: null,
          source: 'https://devin.ai/pricing',
          checked: '2026-12-18',
          prices: {
            Pro: 20,
            Max: 200,
            'Teams (flat, up to 100 members)': 80,
          },
          note: 'Pro $20, Max $200 per month. Teams $80/month flat for up to 100 members. Enterprise: let\'s talk.',
        },
        {
          id: 'devin-acu',
          name: 'Devin Agent Compute Unit (ACU)',
          shortLabel: 'Devin ACU',
          vendor: 'Cognition',
          unit: '$/ACU',
          avgPricePerUnit: null,
          display: 'not public',
          source: 'https://docs.devin.ai/admin/billing',
          checked: '2026-12-18',
          note: 'Not public: Enterprise customers are billed in ACUs at the rate set in their order form.',
        },
        {
          id: 'pplx-search',
          name: 'Perplexity Search API (successor path from Sonar)',
          shortLabel: 'Search API /1K',
          vendor: 'Perplexity',
          unit: '$/1K requests',
          avgPricePerUnit: 5.0,
          display: null,
          source: 'https://docs.perplexity.ai/getting-started/pricing',
          checked: '2026-12-18',
          prices: {
            'Search API': 5.0,
            'Fast Search': 1.0,
          },
          note: 'Fast Search $1.00 per 1K requests. Sonar Chat Completions support ended Sep 27, 2026; migrated to the Agent API.',
        },
      ],
      summary: [
        {
          label: 'Avg entry paid plan (5 plans)',
          shortLabel: 'Entry plan ~$21/mo',
          value: 21.0,
          unit: '$/month',
          members: {
            'ChatGPT Plus': 20,
            'Perplexity Pro (billed annually)': 17,
            'Grok Build / Cursor Premium': 30,
            'Devin Pro': 20,
            'Microsoft 365 Copilot Business (paid yearly, promo)': 18,
          },
        },
        {
          label: 'Perplexity Enterprise Pro seat',
          shortLabel: 'Ent Pro $40/seat/mo',
          value: 40,
          unit: '$/seat/month',
        },
        {
          label: 'Perplexity Search API',
          shortLabel: '$5 per 1K requests',
          value: 5.0,
          unit: '$/1K requests',
        },
      ],
    },
  ] as const satisfies readonly ResearchLayer[],
  markupEstimates: [
    {
      id: 'raw-to-dedicated',
      label: 'Raw H100 to dedicated inference H100',
      estimate: true,
      from: { layer: 'hyperscalers', value: 7.898, unit: '$/GPU-hour' },
      to: { layer: 'inference', value: 6.663, unit: '$/GPU-hour' },
      ratio: 0.84,
      note: 'Estimate. Dedicated H100 list price averages 16% below the average raw H100 on-demand list price across 6 providers, but 1.22x to 1.78x Nebius\'s $4.50. List prices, not realized revenue per GPU.',
    },
    {
      id: 'open-to-frontier',
      label: 'Open-model tokens to frontier flagship tokens',
      estimate: true,
      from: {
        layer: 'inference',
        value: 0.525,
        unit: '$/1M tokens, blended 3:1 input:output',
      },
      to: {
        layer: 'inference (frontier sub-tier)',
        value: 9.0,
        unit: '$/1M tokens, blended 3:1 input:output',
      },
      ratio: 17.1,
      note: 'Estimate. Blended price assumes 3 input tokens per output token. Frontier flagships: gpt-6.3-astra and Fable 5.2 ($16.00 blended), Claude Opus 5.5 ($8.00), grok-4.7 ($3.00).',
    },
    {
      id: 'tokens-to-seats',
      label: 'Tokens to seats',
      estimate: false,
      ratio: null,
      note: 'Not estimated: converting $/1M tokens to $/seat needs tokens used per seat per month, which is not public.',
    },
  ] as const satisfies readonly MarkupEstimate[],
  sources: [
    { name: 'nebius', url: 'https://nebius.com/prices', checked: '2026-12-18' },
    { name: 'lambda', url: 'https://lambda.ai/pricing', checked: '2026-12-18' },
    { name: 'coreweave', url: 'https://www.coreweave.com/pricing', checked: '2026-12-18' },
    {
      name: 'aws_ec2',
      url: 'https://aws.amazon.com/ec2/pricing/on-demand/ (figures from AWS public price list https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonEC2/current/us-east-1/index.json, US East N. Virginia, Linux shared)',
      checked: '2026-12-18',
    },
    {
      name: 'aws_s3',
      url: 'https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3/current/us-east-1/index.json',
      checked: '2026-12-18',
    },
    {
      name: 'aws_dt',
      url: 'https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AWSDataTransfer/current/index.json',
      checked: '2026-12-18',
    },
    {
      name: 'gcp',
      url: 'https://cloud.google.com/products/compute/pricing/accelerator-optimized (Iowa us-central1)',
      checked: '2026-12-18',
    },
    {
      name: 'azure',
      url: 'https://prices.azure.com/api/retail/prices (Azure Retail Prices API, East US / East US 2, Linux)',
      checked: '2026-12-18',
    },
    { name: 'together', url: 'https://www.together.ai/pricing', checked: '2026-12-18' },
    {
      name: 'together_docs',
      url: 'https://docs.together.ai/docs/serverless-models',
      checked: '2026-12-18',
    },
    { name: 'fireworks', url: 'https://fireworks.ai/pricing', checked: '2026-12-18' },
    {
      name: 'fireworks_docs',
      url: 'https://docs.fireworks.ai/serverless/pricing',
      checked: '2026-12-18',
    },
    { name: 'baseten', url: 'https://www.baseten.co/pricing/', checked: '2026-12-18' },
    {
      name: 'nebius_tf',
      url: 'https://tokenfactory.nebius.com/model-catalog.md',
      checked: '2026-12-18',
    },
    {
      name: 'nebius_tf_ded',
      url: 'https://docs.tokenfactory.nebius.com/ai-models-inference/dedicated-endpoints/overview.md',
      checked: '2026-12-18',
    },
    {
      name: 'openai',
      url: 'https://developers.openai.com/api/docs/pricing',
      checked: '2026-12-18',
    },
    { name: 'anthropic', url: 'https://www.anthropic.com/pricing', checked: '2026-12-18' },
    { name: 'xai', url: 'https://docs.x.ai/docs/pricing', checked: '2026-12-18' },
    {
      name: 'pplx',
      url: 'https://www.perplexity.ai/hub/pricing (live site returned 403 to fetch; read from Internet Archive snapshot of Dec 18, 2026: https://web.archive.org/web/20261218114520/https://www.perplexity.ai/hub/pricing)',
      checked: '2026-12-18',
    },
    {
      name: 'pplx_ent',
      url: 'https://www.perplexity.ai/help-center/en/articles/10352986-enterprise-pricing-and-billing-frequently-asked-questions (read from Internet Archive snapshot of Nov 8, 2026)',
      checked: '2026-12-18',
    },
    {
      name: 'pplx_api',
      url: 'https://docs.perplexity.ai/getting-started/pricing',
      checked: '2026-12-18',
    },
    {
      name: 'sonar',
      url: 'https://docs.perplexity.ai/docs/agent-api/migrate-from-sonar/overview',
      checked: '2026-12-18',
    },
    {
      name: 'cursor',
      url: 'https://cursor.com/help/account-and-billing/pricing (redirects to https://docs.grok.com/build/agents-window/help/account-and-billing/pricing)',
      checked: '2026-12-18',
    },
    { name: 'chatgpt', url: 'https://chatgpt.com/pricing', checked: '2026-12-18' },
    {
      name: 'chatgpt_biz',
      url: 'https://openai.com/api/pricing/ (redirects to ChatGPT Business pricing)',
      checked: '2026-12-18',
    },
    {
      name: 'copilot',
      url: 'https://www.microsoft.com/en-us/microsoft-365-copilot/business',
      checked: '2026-12-18',
    },
    { name: 'devin', url: 'https://devin.ai/pricing', checked: '2026-12-18' },
    { name: 'devin_docs', url: 'https://docs.devin.ai/admin/billing', checked: '2026-12-18' },
  ] as const,
} as const;

/** Curated notes & source gaps called out on the breakdown page. */
export const VALUE_CHAIN_SOURCE_GAPS = [
  'Cursor pricing pages redirect to Grok Build (cursor.com/pricing → docs.grok.com).',
  'Sonar Chat Completions support ended Sep 27, 2026; migrated to the Agent API.',
  'Devin ACU (Agent Compute Unit) price is not public — enterprise order-form rates only.',
  'Perplexity consumer and enterprise seat prices were read from Internet Archive snapshots (live hub returned 403).',
  'Nebius, CoreWeave and Lambda reserved / committed H100: contact sales (quote-only); CoreWeave cites up to 60% off on-demand.',
  'Nebius Token Factory dedicated endpoints: per GPU-hour, per-minute billing, rate not public.',
  'Llama 3.3 70B serverless was not listed by name on the four catalogs checked.',
] as const;
