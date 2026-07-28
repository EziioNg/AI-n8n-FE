# n8n Workflow Guide - Game Marketing MVP

## Architecture Overview

```
User → Frontend → NestJS Create Brief API → PostgreSQL → n8n Webhook → AI Agent → Google Sheets → Response
```

The MVP workflow demonstrates automated marketing content generation without complex orchestration.

## Workflow Explanation

### Step 1: Webhook Trigger
- Receives POST request from NestJS backend after brief creation
- Accepts JSON payload containing brief details
- Passes data to next node for processing

### Step 2: Edit Fields (Set)
- Adds AI prompt template with brief data
- Prepares structured output schema for AI Agent
- Ensures consistent data format

### Step 3: AI Agent (OpenAI)
- Generates marketing content based on brief details
- Uses structured output to return JSON
- Produces: Google Ads, Facebook Ads, Instagram Caption, Twitter/X Post, LinkedIn Post, Blog Introduction, Email Subject, Email Body, CTA, Keywords, Hashtags

### Step 4: Google Sheets Append Row
- Maps generated content to spreadsheet columns
- Appends new row with brief ID, user info, game details, and all generated content
- Creates permanent record of automation output

### Step 5: Respond to Webhook
- Returns success response to NestJS backend
- Includes brief ID and status
- Allows backend to complete request without blocking

## Node Configuration

### Node 1: Webhook

**Node Name:** `Webhook - Receive Brief`

**Purpose:** Receive brief payload from NestJS backend

**Node Type:** `n8n-nodes-base.webhook`

**Configuration:**
- HTTP Method: POST
- Path: `game-marketing-brief`
- Authentication: None (or use header-based auth if needed)
- Response Mode: `on received`

**Input:** JSON payload from NestJS

**Output:** Brief object with all fields

**Example Request Body:**
```json
{
  "id": "brief-a1b2c3d4",
  "userId": "user-xyz123",
  "gameName": "Stellar Conquest",
  "genre": "Strategy",
  "platforms": ["PC", "Mobile"],
  "description": "An epic space strategy game where players build galactic empires.",
  "ageRange": [18, 35],
  "region": "Global",
  "playerPersona": "Competitive strategists who enjoy deep gameplay",
  "campaignType": "Launch",
  "contentTypes": ["Ad Copy", "Social Posts", "Blog", "Email"],
  "tone": "Epic",
  "keyFeatures": ["200+ star systems", "Dynamic economies", "Cross-platform play"],
  "competitors": "Stellaris, Endless Space",
  "specialInstructions": "Focus on the epic scale and strategic depth",
  "createdAt": "2025-06-15T10:30:00Z"
}
```

**Environment Variables:**
- None required

**Credentials:** None

**Error Handling:** Webhook automatically returns 400 on invalid JSON

---

### Node 2: Edit Fields (Set)

**Node Name:** `Prepare AI Prompt`

**Purpose:** Construct AI prompt and structured output schema

**Node Type:** `n8n-nodes-base.set`

**Configuration:**
- Mode: `Combine All Fields`
- Fields to Set:
  - `aiPrompt`: Constructed prompt string
  - `outputSchema`: JSON schema for structured output

**Input:** Brief object from Webhook

**Output:** Brief object + aiPrompt + outputSchema

**Expressions:**
```javascript
// aiPrompt
`You are a game marketing copywriter. Generate marketing content for a game brief.

Game: {{ $json.gameName }}
Genre: {{ $json.genre }}
Platforms: {{ $json.platforms.join(', ') }}
Description: {{ $json.description }}
Target Age: {{ $json.ageRange[0] }}-{{ $json.ageRange[1] }}
Region: {{ $json.region }}
Player Persona: {{ $json.playerPersona }}
Campaign Type: {{ $json.campaignType }}
Content Types: {{ $json.contentTypes.join(', ') }}
Tone: {{ $json.tone }}
Key Features: {{ $json.keyFeatures.join(', ') }}
Competitors: {{ $json.competitors }}
Special Instructions: {{ $json.specialInstructions }}

Generate structured marketing content in JSON format following the provided schema.`

// outputSchema (JSON object)
{
  "type": "object",
  "properties": {
    "googleAds": {
      "type": "object",
      "properties": {
        "headline": {"type": "string"},
        "description": {"type": "string"},
        "cta": {"type": "string"}
      },
      "required": ["headline", "description", "cta"]
    },
    "facebookAds": {
      "type": "object",
      "properties": {
        "headline": {"type": "string"},
        "body": {"type": "string"},
        "cta": {"type": "string"}
      },
      "required": ["headline", "body", "cta"]
    },
    "instagramCaption": {"type": "string"},
    "twitterPost": {"type": "string"},
    "linkedinPost": {"type": "string"},
    "blogIntroduction": {"type": "string"},
    "emailSubject": {"type": "string"},
    "emailBody": {"type": "string"},
    "cta": {"type": "string"},
    "keywords": {"type": "array", "items": {"type": "string"}},
    "hashtags": {"type": "array", "items": {"type": "string"}}
  },
  "required": ["googleAds", "facebookAds", "instagramCaption", "twitterPost", "linkedinPost", "blogIntroduction", "emailSubject", "emailBody", "cta", "keywords", "hashtags"]
}
```

**Environment Variables:** None

**Credentials:** None

**Error Handling:** None (data transformation only)

---

### Node 3: AI Agent

**Node Name:** `Generate Marketing Content`

**Purpose:** Generate structured marketing content using AI

**Node Type:** `@n8n/n8n-nodes-langchain.agent` (or `n8n-nodes-base.openAi` with structured output)

**Configuration:**
- Model: `gpt-4o` or `gpt-4-turbo`
- Temperature: 0.7
- Max Tokens: 2000
- System Prompt: "You are an expert game marketing copywriter. Generate compelling, platform-specific marketing content that resonates with the target audience."
- User Prompt: `{{ $json.aiPrompt }}`
- Structured Output: Enabled
- Output Schema: `{{ $json.outputSchema }}`

**Input:** Brief object with aiPrompt and outputSchema

**Output:** Structured JSON with all marketing content

**Example Output:**
```json
{
  "googleAds": {
    "headline": "Command the Galaxy",
    "description": "Build your empire from a single outpost to a galactic superpower. Stellar Conquest combines deep strategic gameplay with stunning visuals.",
    "cta": "Play Now — Free to Start"
  },
  "facebookAds": {
    "headline": "Your Empire Awaits",
    "body": "From humble beginnings to galactic domination. Forge alliances, wage wars, and discover ancient technologies across 200+ unique star systems.",
    "cta": "Download Free Today"
  },
  "instagramCaption": "✨ Welcome to the age of galactic empires. Stellar Conquest drops TODAY — and the universe is yours for the taking. Who's ready to build their empire? 🌌 #StellarConquest #GamingCommunity",
  "twitterPost": "🚀 The galaxy isn't going to conquer itself. Stellar Conquest is LIVE — build your empire, forge alliances, and dominate the cosmos. 200+ star systems. Infinite strategies. #StellarConquest #GameLaunch",
  "linkedinPost": "Excited to announce the launch of Stellar Conquest — our most ambitious strategy game to date. Key highlights: 200+ procedurally influenced star systems, Deep diplomatic & economic systems, Cross-platform play. Strategy gaming just leveled up.",
  "blogIntroduction": "After three years of development, Stellar Conquest is finally here. Discover how we built a strategy game that lets you truly feel like a galactic emperor.",
  "emailSubject": "🚀 Your Galaxy Awaits — Stellar Conquest is LIVE",
  "emailBody": "Commander, The stars are calling — and today, you answer. Stellar Conquest is officially live. What's waiting for you: 200+ unique star systems, Deep strategic gameplay, Cross-platform play.",
  "cta": "Start Your Conquest",
  "keywords": ["space strategy", "galactic empire", "strategy game", "4x game", "space sim"],
  "hashtags": ["#StellarConquest", "#StrategyGaming", "#SpaceGames", "#GameLaunch", "#IndieGame"]
}
```

**Environment Variables:**
- `OPENAI_API_KEY` (set in n8n credentials)

**Credentials:** OpenAI API Credential

**Error Handling:** 
- Retry on failure: 3 times
- Fallback to default template if AI fails

---

### Node 4: Edit Fields (Map to Sheets)

**Node Name:** `Map to Google Sheets`

**Purpose:** Flatten AI output for Google Sheets column mapping

**Node Type:** `n8n-nodes-base.set`

**Configuration:**
- Mode: `Combine All Fields`
- Fields to Set:
  - `briefId`: `{{ $json.id }}`
  - `userId`: `{{ $json.userId }}`
  - `gameName`: `{{ $json.gameName }}`
  - `genre`: `{{ $json.genre }}`
  - `platforms`: `{{ $json.platforms.join(', ') }}`
  - `campaignType`: `{{ $json.campaignType }}`
  - `tone`: `{{ $json.tone }}`
  - `description`: `{{ $json.description }}`
  - `googleAdsHeadline`: `{{ $json.output.googleAds.headline }}`
  - `googleAdsDescription`: `{{ $json.output.googleAds.description }}`
  - `googleAdsCTA`: `{{ $json.output.googleAds.cta }}`
  - `facebookAdsHeadline`: `{{ $json.output.facebookAds.headline }}`
  - `facebookAdsBody`: `{{ $json.output.facebookAds.body }}`
  - `facebookAdsCTA`: `{{ $json.output.facebookAds.cta }}`
  - `instagramCaption`: `{{ $json.output.instagramCaption }}`
  - `twitterPost`: `{{ $json.output.twitterPost }}`
  - `linkedinPost`: `{{ $json.output.linkedinPost }}`
  - `blogIntroduction`: `{{ $json.output.blogIntroduction }}`
  - `emailSubject`: `{{ $json.output.emailSubject }}`
  - `emailBody`: `{{ $json.output.emailBody }}`
  - `cta`: `{{ $json.output.cta }}`
  - `keywords`: `{{ $json.output.keywords.join(', ') }}`
  - `hashtags`: `{{ $json.output.hashtags.join(', ') }}`
  - `createdAt`: `{{ $json.createdAt }}`
  - `workflowTime`: `{{ $now.toISO() }}`
  - `status`: `completed`

**Input:** AI Agent output + original brief data

**Output:** Flattened object for Google Sheets

**Environment Variables:** None

**Credentials:** None

**Error Handling:** None (data transformation only)

---

### Node 5: Google Sheets

**Node Name:** `Append to Google Sheets`

**Purpose:** Append generated content to Google Sheets

**Node Type:** `n8n-nodes-base.googleSheets`

**Configuration:**
- Operation: `Append`
- Sheet ID: (Your Google Sheet ID)
- Sheet Name: `Briefs`
- Range: `A1` (auto-detects columns)
- Columns to Map: All fields from previous node

**Input:** Flattened object with all fields

**Output:** Success confirmation

**Environment Variables:** None

**Credentials:** Google Sheets OAuth2 Credential

**Error Handling:**
- Retry on failure: 3 times
- Log error but continue to respond to webhook

---

### Node 6: Respond to Webhook

**Node Name:** `Respond to Webhook`

**Purpose:** Return success response to NestJS backend

**Node Type:** `n8n-nodes-base.respondToWebhook`

**Configuration:**
- Respond With: `JSON`
- Response Body:
```json
{
  "success": true,
  "briefId": "{{ $('Webhook - Receive Brief').item.json.id }}",
  "status": "completed",
  "message": "Marketing content generated successfully"
}
```
- Status Code: 200

**Input:** Success from Google Sheets (or error handling branch)

**Output:** HTTP response to webhook caller

**Environment Variables:** None

**Credentials:** None

**Error Handling:**
- If Google Sheets fails, still return success with warning
- Include error details in response if needed

---

## Credentials Setup

### OpenAI Credential

1. In n8n, go to Credentials → Add Credential
2. Select "OpenAI API"
3. Name: `OpenAI - Marketing AI`
4. API Key: Your OpenAI API key
5. Model: `gpt-4o` (or `gpt-4-turbo`)

### Google Sheets Credential

1. In n8n, go to Credentials → Add Credential
2. Select "Google Sheets OAuth2"
3. Name: `Google Sheets - Marketing Briefs`
4. Follow OAuth2 flow to authorize n8n to access your Google account
5. Grant access to the specific spreadsheet

---

## Google Sheets Schema

### Sheet Name: `Briefs`

### Column Headers (Row 1):

| Column | Description | Example |
|--------|-------------|---------|
| Brief ID | Unique brief identifier | brief-a1b2c3d4 |
| User ID | User who created brief | user-xyz123 |
| Game Name | Name of the game | Stellar Conquest |
| Genre | Game genre | Strategy |
| Platforms | Target platforms | PC, Mobile |
| Campaign Type | Type of campaign | Launch |
| Tone | Content tone | Epic |
| Description | Game description | An epic space strategy game... |
| Google Ads Headline | Google Ads headline | Command the Galaxy |
| Google Ads Description | Google Ads description | Build your empire... |
| Google Ads CTA | Google Ads call-to-action | Play Now — Free to Start |
| Facebook Ads Headline | Facebook Ads headline | Your Empire Awaits |
| Facebook Ads Body | Facebook Ads body | From humble beginnings... |
| Facebook Ads CTA | Facebook Ads call-to-action | Download Free Today |
| Instagram Caption | Instagram post caption | ✨ Welcome to the age... |
| Twitter Post | Twitter/X post content | 🚀 The galaxy isn't going... |
| LinkedIn Post | LinkedIn post content | Excited to announce... |
| Blog Introduction | Blog article introduction | After three years... |
| Email Subject | Email subject line | 🚀 Your Galaxy Awaits... |
| Email Body | Email body content | Commander, The stars are calling... |
| CTA | General call-to-action | Start Your Conquest |
| Keywords | SEO keywords | space strategy, galactic empire... |
| Hashtags | Social media hashtags | #StellarConquest #StrategyGaming... |
| Created At | Brief creation timestamp | 2025-06-15T10:30:00Z |
| Workflow Time | Workflow execution timestamp | 2025-06-15T10:31:00Z |
| Status | Workflow status | completed |

---

## How to Import Workflow

1. Open n8n in your browser (usually http://localhost:5678)
2. Click "Import from File" or "Import from URL"
3. Select the workflow JSON file: `/FE/docs/workflows/game-marketing-mvp.json`
4. Review the imported workflow
5. Configure credentials for OpenAI and Google Sheets
6. Activate the workflow by clicking the toggle switch
7. Copy the webhook URL (shown in the Webhook node)

---

## How to Test Locally

### Prerequisites:
- n8n running in Docker Desktop
- OpenAI API key
- Google Sheets spreadsheet created
- NestJS backend running
- PostgreSQL database running

### Test Steps:

1. **Start n8n:**
   ```bash
   docker run -it --rm \
     --name n8n \
     -p 5678:5678 \
     -v ~/.n8n:/home/node/.n8n \
     n8nio/n8n
   ```

2. **Import and activate workflow** in n8n UI

3. **Copy webhook URL** from the Webhook node (e.g., `http://localhost:5678/webhook/game-marketing-brief`)

4. **Configure backend environment variable:**
   ```bash
   N8N_WEBHOOK_URL=http://localhost:5678/webhook/game-marketing-brief
   ```

5. **Test with curl:**
   ```bash
   curl -X POST http://localhost:5678/webhook/game-marketing-brief \
     -H "Content-Type: application/json" \
     -d '{
       "id": "brief-test123",
       "userId": "user-test456",
       "gameName": "Test Game",
       "genre": "Strategy",
       "platforms": ["PC"],
       "description": "A test game for automation",
       "ageRange": [18, 35],
       "region": "Global",
       "playerPersona": "Test persona",
       "campaignType": "Launch",
       "contentTypes": ["Ad Copy"],
       "tone": "Exciting",
       "keyFeatures": ["Feature 1"],
       "competitors": "",
       "specialInstructions": "",
       "createdAt": "2025-06-15T10:30:00Z"
     }'
   ```

6. **Verify:**
   - n8n workflow executes successfully
   - Google Sheets has new row with generated content
   - Webhook returns success response

7. **Test via frontend:**
   - Start NestJS backend
   - Start Next.js frontend
   - Login and create a brief
   - Verify webhook is triggered
   - Check Google Sheets for new row

---

## Expected Request Body

The webhook expects the following JSON payload (sent from NestJS backend):

```json
{
  "id": "string",
  "userId": "string",
  "gameName": "string",
  "genre": "string",
  "platforms": ["string"],
  "description": "string",
  "ageRange": [number, number],
  "region": "string",
  "playerPersona": "string",
  "campaignType": "string",
  "contentTypes": ["string"],
  "tone": "string",
  "keyFeatures": ["string"],
  "competitors": "string",
  "specialInstructions": "string",
  "createdAt": "ISO 8601 string"
}
```

All fields match the backend `Brief` entity and `CreateBriefDto`.

---

## Expected Response Body

The webhook returns:

```json
{
  "success": true,
  "briefId": "brief-a1b2c3d4",
  "status": "completed",
  "message": "Marketing content generated successfully"
}
```

---

## Troubleshooting

### Webhook Not Triggered

**Symptom:** NestJS calls webhook but n8n shows no execution

**Solutions:**
- Verify webhook URL is correct and accessible
- Check n8n is running and workflow is active
- Ensure webhook path matches (`/webhook/game-marketing-brief`)
- Check firewall/network settings
- Test webhook URL with curl directly

### OpenAI API Error

**Symptom:** AI Agent node fails with API error

**Solutions:**
- Verify OpenAI API key is valid and has credits
- Check model name is correct (`gpt-4o` or `gpt-4-turbo`)
- Reduce max tokens if hitting limits
- Check structured output schema is valid JSON
- Try with simpler prompt first

### Google Sheets Error

**Symptom:** Google Sheets node fails to append row

**Solutions:**
- Verify OAuth2 credentials are authorized
- Check spreadsheet ID is correct
- Ensure sheet name exists (`Briefs`)
- Verify n8n has write permissions
- Check column headers match exactly
- Try appending to a test sheet first

### Structured Output Parsing Error

**Symptom:** AI returns content but structured output fails

**Solutions:**
- Verify output schema is valid JSON Schema
- Simplify schema (remove nested objects if needed)
- Increase max tokens for longer responses
- Use `gpt-4o` for better structured output
- Add fallback to parse raw JSON if structured output fails

### Timeout Errors

**Symptom:** Workflow times out before completion

**Solutions:**
- Increase webhook timeout in n8n settings
- Reduce AI response length (lower max tokens)
- Use faster model (`gpt-4o` instead of `gpt-4`)
- Add error handling to continue on timeout
- Consider async workflow with polling

### CORS Issues

**Symptom:** NestJS cannot call webhook due to CORS

**Solutions:**
- If webhook is called from backend (server-side), CORS doesn't apply
- If called from frontend, configure n8n CORS settings
- Use proxy or backend-to-backend communication
- Ensure webhook URL is correct (localhost vs IP)

---

## Common Errors

### 1. "Webhook URL not accessible"

**Cause:** n8n not running or wrong URL

**Fix:** Start n8n and verify URL with curl

### 2. "OpenAI API key invalid"

**Cause:** Wrong or expired API key

**Fix:** Regenerate API key and update credentials

### 3. "Google Sheets authorization failed"

**Cause:** OAuth2 token expired or insufficient permissions

**Fix:** Re-authorize credentials in n8n

### 4. "Structured output validation failed"

**Cause:** AI response doesn't match schema

**Fix:** Simplify schema or use raw JSON parsing

### 5. "Workflow execution timeout"

**Cause:** AI taking too long to generate

**Fix:** Increase timeout or reduce response length

---

## Docker Desktop Notes

### Running n8n in Docker Desktop:

```bash
# Pull n8n image
docker pull n8nio/n8n

# Run n8n with persistent storage
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  -e N8N_BASIC_AUTH_ACTIVE=true \
  -e N8N_BASIC_AUTH_USER=admin \
  -e N8N_BASIC_AUTH_PASSWORD=password \
  -e WEBHOOK_URL=http://localhost:5678/ \
  n8nio/n8n
```

### Accessing n8n:
- Open browser to `http://localhost:5678`
- Login with credentials (if basic auth enabled)

### Stopping n8n:
```bash
docker stop n8n
```

### Viewing logs:
```bash
docker logs n8n
```

### Important Notes:
- Volume mount (`-v ~/.n8n:/home/node/.n8n`) persists workflows and credentials
- Port mapping (`-p 5678:5678`) exposes n8n UI
- `WEBHOOK_URL` environment variable sets base URL for webhooks
- Basic auth is recommended for production

---

## AI Prompt Used by AI Agent

```
You are a game marketing copywriter. Generate marketing content for a game brief.

Game: {{ gameName }}
Genre: {{ genre }}
Platforms: {{ platforms }}
Description: {{ description }}
Target Age: {{ ageRange[0] }}-{{ ageRange[1] }}
Region: {{ region }}
Player Persona: {{ playerPersona }}
Campaign Type: {{ campaignType }}
Content Types: {{ contentTypes }}
Tone: {{ tone }}
Key Features: {{ keyFeatures }}
Competitors: {{ competitors }}
Special Instructions: {{ specialInstructions }}

Generate structured marketing content in JSON format following the provided schema.

Guidelines:
- Make headlines punchy and attention-grabbing (under 30 characters)
- Write descriptions that highlight unique selling points
- Create platform-specific content (Twitter: short & hashtags, LinkedIn: professional, Instagram: visual & engaging)
- Include relevant keywords for SEO
- Generate 5-10 relevant hashtags
- Ensure CTA is clear and action-oriented
- Match the specified tone (Exciting, Professional, Playful, Epic, Mysterious, Casual, Urgent)
- Reference competitors to differentiate the game
- Follow special instructions for specific requirements
```

---

## Structured Output Parser Schema

```json
{
  "type": "object",
  "properties": {
    "googleAds": {
      "type": "object",
      "properties": {
        "headline": {
          "type": "string",
          "description": "Google Ads headline (max 30 characters)"
        },
        "description": {
          "type": "string",
          "description": "Google Ads description (max 90 characters)"
        },
        "cta": {
          "type": "string",
          "description": "Call-to-action (max 15 characters)"
        }
      },
      "required": ["headline", "description", "cta"]
    },
    "facebookAds": {
      "type": "object",
      "properties": {
        "headline": {
          "type": "string",
          "description": "Facebook Ads headline"
        },
        "body": {
          "type": "string",
          "description": "Facebook Ads body text"
        },
        "cta": {
          "type": "string",
          "description": "Call-to-action button text"
        }
      },
      "required": ["headline", "body", "cta"]
    },
    "instagramCaption": {
      "type": "string",
      "description": "Instagram post caption with emojis"
    },
    "twitterPost": {
      "type": "string",
      "description": "Twitter/X post (under 280 characters)"
    },
    "linkedinPost": {
      "type": "string",
      "description": "LinkedIn professional post"
    },
    "blogIntroduction": {
      "type": "string",
      "description": "Blog article introduction paragraph"
    },
    "emailSubject": {
      "type": "string",
      "description": "Email subject line"
    },
    "emailBody": {
      "type": "string",
      "description": "Email body content"
    },
    "cta": {
      "type": "string",
      "description": "General call-to-action phrase"
    },
    "keywords": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "SEO keywords (5-10 items)"
    },
    "hashtags": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Social media hashtags (5-10 items)"
    }
  },
  "required": [
    "googleAds",
    "facebookAds",
    "instagramCaption",
    "twitterPost",
    "linkedinPost",
    "blogIntroduction",
    "emailSubject",
    "emailBody",
    "cta",
    "keywords",
    "hashtags"
  ]
}
```

---

## Testing Guide

### Unit Testing (Individual Nodes):

1. **Test Webhook:**
   - Send test payload via curl
   - Verify webhook receives data
   - Check output in n8n execution log

2. **Test AI Agent:**
   - Manually trigger AI Agent node
   - Verify structured output matches schema
   - Check content quality and relevance

3. **Test Google Sheets:**
   - Manually trigger Google Sheets node
   - Verify row is appended correctly
   - Check all columns are populated

### Integration Testing (Full Workflow):

1. **End-to-end test:**
   - Create brief via frontend
   - Verify webhook is triggered
   - Check n8n workflow execution
   - Verify Google Sheets has new row
   - Check webhook response

2. **Error handling test:**
   - Test with invalid payload
   - Test with missing OpenAI credentials
   - Test with Google Sheets offline
   - Verify graceful error handling

3. **Performance test:**
   - Create multiple briefs in succession
   - Verify workflow handles concurrent requests
   - Check response times are acceptable

### Regression Testing:

After any changes:
1. Re-run full workflow
2. Verify output format unchanged
3. Check Google Sheets schema still matches
4. Test error scenarios

---

## Monitoring and Maintenance

### Monitoring:
- Check n8n execution logs regularly
- Monitor OpenAI API usage and costs
- Track Google Sheets quota usage
- Set up alerts for workflow failures

### Maintenance:
- Update AI prompts based on performance
- Refresh Google Sheets credentials when expired
- Update workflow if backend DTO changes
- Review and optimize prompt periodically

### Backup:
- Export workflow JSON regularly
- Backup Google Sheets data
- Document any custom changes
- Version control workflow configuration
