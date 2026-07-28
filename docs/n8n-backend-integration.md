# n8n Backend Integration Guide

## Where to Trigger Webhook

### Recommended Location

**File:** `/BE/src/briefs/briefs.service.ts`

**Method:** `create()`

**Location:** After PostgreSQL save, before return statement

**Current TODO Comment:** Lines 75-77

```typescript
async create(dto: CreateBriefDto, userId: string) {
  const now = new Date();

  const brief = this.briefRepository.create({
    id: `brief-${uuidv4().slice(0, 8)}`,
    userId,
    gameName: dto.gameName,
    genre: dto.genre,
    platforms: dto.platforms,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    campaignType: dto.campaignType,
    contentTypes: dto.contentTypes,
    description: dto.description,
    ageRangeMin: (dto.ageRange as [number, number])?.[0] ?? 18,
    ageRangeMax: (dto.ageRange as [number, number])?.[1] ?? 35,
    region: dto.region ?? 'Global',
    playerPersona: dto.playerPersona ?? '',
    tone: dto.tone,
    keyFeatures: dto.keyFeatures ?? [],
    competitors: dto.competitors ?? '',
    specialInstructions: dto.specialInstructions ?? '',
  });

  const saved = await this.briefRepository.save(brief);

  // TODO(n8n): After the MVP workflow is ready, send the saved brief payload
  // to the configured n8n webhook here. This should happen after PostgreSQL
  // persistence succeeds and should not block the current MVP create flow.

  return this.mapToApiResponse(saved);
}
```

### Implementation Strategy

Replace the TODO comment with webhook trigger code. The webhook should:

1. **Fire after successful PostgreSQL save** - Data must be persisted first
2. **Be non-blocking** - Don't wait for n8n response before returning to frontend
3. **Handle errors gracefully** - n8n failure shouldn't break brief creation
4. **Include all brief data** - Send complete brief object to n8n
5. **Use environment variable** - Configure webhook URL via env var

---

## Webhook Helper Implementation

### Step 1: Create Webhook Helper Service

**File:** `/BE/src/common/webhook.service.ts` (new file)

```typescript
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);
  private readonly webhookUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    this.webhookUrl = this.configService.get<string>('N8N_WEBHOOK_URL') || '';
  }

  /**
   * Send webhook to n8n workflow
   * Non-blocking - doesn't wait for response
   */
  async sendBriefWebhook(briefData: any): Promise<void> {
    if (!this.webhookUrl) {
      this.logger.warn('N8N_WEBHOOK_URL not configured, skipping webhook');
      return;
    }

    // Fire and forget - don't await
    this.httpService
      .post(this.webhookUrl, briefData, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json',
        },
      })
      .subscribe({
        next: () => {
          this.logger.log(`Webhook sent successfully for brief ${briefData.id}`);
        },
        error: (error) => {
          this.logger.error(
            `Webhook failed for brief ${briefData.id}: ${error.message}`,
            error.stack,
          );
        },
      });
  }
}
```

### Step 2: Register Webhook Service in App Module

**File:** `/BE/src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { WebhookService } from './common/webhook.service';
// ... other imports

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HttpModule,
    // ... other modules
  ],
  providers: [
    WebhookService,
    // ... other providers
  ],
  exports: [
    WebhookService,
    // ... other exports
  ],
})
export class AppModule {}
```

### Step 3: Inject and Use in BriefsService

**File:** `/BE/src/briefs/briefs.service.ts`

```typescript
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { CreateBriefDto } from './dto/create-brief.dto';
import { UpdateBriefDto } from './dto/update-brief.dto';
import { Brief } from './entities/brief.entity';
import { WebhookService } from '../common/webhook.service';

@Injectable()
export class BriefsService {
  private readonly logger = new Logger(BriefsService.name);

  constructor(
    @InjectRepository(Brief)
    private readonly briefRepository: Repository<Brief>,
    private readonly webhookService: WebhookService,
  ) {}

  async create(dto: CreateBriefDto, userId: string) {
    const now = new Date();

    const brief = this.briefRepository.create({
      id: `brief-${uuidv4().slice(0, 8)}`,
      userId,
      gameName: dto.gameName,
      genre: dto.genre,
      platforms: dto.platforms,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      campaignType: dto.campaignType,
      contentTypes: dto.contentTypes,
      description: dto.description,
      ageRangeMin: (dto.ageRange as [number, number])?.[0] ?? 18,
      ageRangeMax: (dto.ageRange as [number, number])?.[1] ?? 35,
      region: dto.region ?? 'Global',
      playerPersona: dto.playerPersona ?? '',
      tone: dto.tone,
      keyFeatures: dto.keyFeatures ?? [],
      competitors: dto.competitors ?? '',
      specialInstructions: dto.specialInstructions ?? '',
    });

    const saved = await this.briefRepository.save(brief);

    // Trigger n8n webhook (non-blocking)
    const briefPayload = this.mapToApiResponse(saved);
    this.webhookService.sendBriefWebhook(briefPayload).catch((error) => {
      this.logger.error(`Failed to send webhook: ${error.message}`);
    });

    return briefPayload;
  }

  // ... rest of the service methods
}
```

---

## Environment Variables

Add to `/BE/.env`:

```bash
# n8n Webhook Configuration
N8N_WEBHOOK_URL=http://localhost:5678/webhook/game-marketing-brief
```

**Notes:**
- If `N8N_WEBHOOK_URL` is not set, webhook is skipped (logged as warning)
- URL should point to your n8n webhook endpoint
- Use `http://localhost:5678` for local development
- Use production n8n URL for production deployment

---

## Timeout Configuration

### Webhook Timeout: 10 seconds

**Rationale:**
- AI generation typically takes 5-15 seconds
- 10 second timeout prevents hanging requests
- Non-blocking design means timeout doesn't affect user experience
- n8n workflow continues execution even if webhook times out

**Configuration:**
```typescript
timeout: 10000, // 10 seconds in HttpService
```

### Adjusting Timeout:

If AI generation consistently takes longer:

```typescript
timeout: 30000, // 30 seconds
```

Or make it configurable:

```typescript
private readonly webhookTimeout: number;

constructor(
  private readonly configService: ConfigService,
  private readonly httpService: HttpService,
) {
  this.webhookTimeout = this.configService.get<number>('N8N_WEBHOOK_TIMEOUT') || 10000;
}

// In sendBriefWebhook:
timeout: this.webhookTimeout,
```

---

## Retry Strategy

### Current Implementation: No Retry

**Rationale:**
- Non-blocking webhook means retries aren't critical
- Failed webhooks are logged for manual review
- Brief is already saved to PostgreSQL
- Google Sheets append can be done manually if needed

### Optional Retry Implementation:

If you want automatic retries:

```typescript
async sendBriefWebhook(briefData: any): Promise<void> {
  if (!this.webhookUrl) {
    this.logger.warn('N8N_WEBHOOK_URL not configured, skipping webhook');
    return;
  }

  const maxRetries = 3;
  const retryDelay = 1000; // 1 second

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await this.httpService.axiosRef.post(this.webhookUrl, briefData, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
        },
      });
      this.logger.log(`Webhook sent successfully for brief ${briefData.id}`);
      return;
    } catch (error) {
      this.logger.error(
        `Webhook attempt ${attempt}/${maxRetries} failed for brief ${briefData.id}: ${error.message}`,
      );
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
      }
    }
  }

  this.logger.error(`Webhook failed after ${maxRetries} attempts for brief ${briefData.id}`);
}
```

**Trade-offs:**
- **Pros:** Higher success rate, handles transient failures
- **Cons:** Increases latency, more complex error handling

---

## Recommended Error Handling

### 1. Log All Errors

```typescript
this.logger.error(
  `Webhook failed for brief ${briefData.id}: ${error.message}`,
  error.stack,
);
```

### 2. Don't Block Brief Creation

```typescript
// Non-blocking - don't await
this.webhookService.sendBriefWebhook(briefPayload).catch((error) => {
  this.logger.error(`Failed to send webhook: ${error.message}`);
});
```

### 3. Graceful Degradation

If webhook fails:
- Brief is still saved to PostgreSQL ✓
- User can still see brief in dashboard ✓
- Manual n8n trigger possible ✓
- Google Sheets can be updated later ✓

### 4. Monitoring

Add metrics for webhook success/failure:

```typescript
@Injectable()
export class WebhookService {
  private webhookSuccessCount = 0;
  private webhookFailureCount = 0;

  async sendBriefWebhook(briefData: any): Promise<void> {
    // ... webhook logic
    
    try {
      await this.httpService.axiosRef.post(/* ... */);
      this.webhookSuccessCount++;
      this.logger.log(`Webhook success rate: ${this.getSuccessRate()}%`);
    } catch (error) {
      this.webhookFailureCount++;
      this.logger.error(`Webhook success rate: ${this.getSuccessRate()}%`);
    }
  }

  private getSuccessRate(): number {
    const total = this.webhookSuccessCount + this.webhookFailureCount;
    return total > 0 ? Math.round((this.webhookSuccessCount / total) * 100) : 0;
  }
}
```

---

## Why Webhook Should NOT Block Database Save

### 1. User Experience

**Blocking:**
- User waits 10-30 seconds for AI generation
- Poor UX, feels like app is hanging
- May cause user to refresh or abandon

**Non-blocking:**
- Brief saves instantly (< 100ms)
- User sees success immediately
- Can continue working while AI generates

### 2. Reliability

**Blocking:**
- If n8n is down, brief creation fails
- Single point of failure
- Data loss risk

**Non-blocking:**
- Brief always saved to PostgreSQL
- n8n failure doesn't affect data persistence
- Can retry webhook later

### 3. Scalability

**Blocking:**
- Each request holds a connection
- Limits concurrent brief creation
- Resource intensive

**Non-blocking:**
- Fire-and-forget pattern
- Handles high concurrency
- Better resource utilization

### 4. Debugging

**Blocking:**
- Hard to distinguish between DB errors and webhook errors
- Longer stack traces
- Difficult timeout handling

**Non-blocking:**
- Clear separation of concerns
- Webhook errors logged separately
- Easier to debug issues

---

## Webhook Payload Structure

### Payload Sent to n8n

The webhook sends the complete brief object as returned by `mapToApiResponse()`:

```json
{
  "id": "brief-a1b2c3d4",
  "userId": "user-xyz123",
  "gameName": "Stellar Conquest",
  "genre": "Strategy",
  "platforms": ["PC", "Mobile"],
  "status": "pending",
  "createdAt": "2025-06-15T10:30:00.000Z",
  "updatedAt": "2025-06-15T10:30:00.000Z",
  "campaignType": "Launch",
  "contentTypes": ["Ad Copy", "Social Posts", "Blog", "Email"],
  "description": "An epic space strategy game where players build galactic empires.",
  "ageRange": [18, 35],
  "region": "Global",
  "playerPersona": "Competitive strategists who enjoy deep gameplay",
  "tone": "Epic",
  "keyFeatures": ["200+ star systems", "Dynamic economies", "Cross-platform play"],
  "competitors": "Stellaris, Endless Space",
  "specialInstructions": "Focus on the epic scale and strategic depth"
}
```

### Field Mappings

| Backend Field | n8n Field | Type | Description |
|---------------|-----------|------|-------------|
| id | id | string | Brief ID |
| userId | userId | string | User ID who created brief |
| gameName | gameName | string | Game name |
| genre | genre | string | Game genre |
| platforms | platforms | array | Target platforms |
| status | status | string | Brief status (pending) |
| createdAt | createdAt | string | ISO 8601 timestamp |
| updatedAt | updatedAt | string | ISO 8601 timestamp |
| campaignType | campaignType | string | Campaign type |
| contentTypes | contentTypes | array | Content types requested |
| description | description | string | Game description |
| ageRange | ageRange | array | Target age range [min, max] |
| region | region | string | Target region |
| playerPersona | playerPersona | string | Target player persona |
| tone | tone | string | Content tone |
| keyFeatures | keyFeatures | array | Key game features |
| competitors | competitors | string | Competitor games |
| specialInstructions | specialInstructions | string | Special instructions |

---

## Alternative: Async Background Job

If you prefer a job queue instead of fire-and-forget:

### Using Bull Queue

```typescript
import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class WebhookService {
  constructor(
    @InjectQueue('webhook') private readonly webhookQueue: Queue,
  ) {}

  async sendBriefWebhook(briefData: any): Promise<void> {
    await this.webhookQueue.add('send-brief', briefData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: 10,
      removeOnFail: 50,
    });
  }
}
```

### Pros:
- Built-in retries
- Persistent queue
- Better monitoring
- Handles worker restarts

### Cons:
- More complex setup
- Requires Redis
- Additional infrastructure

**Recommendation:** Start with fire-and-forget for MVP, upgrade to queue if needed.

---

## Testing Webhook Integration

### 1. Unit Test Webhook Service

```typescript
describe('WebhookService', () => {
  let service: WebhookService;
  let httpService: HttpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebhookService,
        {
          provide: HttpService,
          useValue: {
            axiosRef: {
              post: jest.fn(),
            },
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'N8N_WEBHOOK_URL') return 'http://localhost:5678/webhook';
              return null;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<WebhookService>(WebhookService);
    httpService = module.get<HttpService>(HttpService);
  });

  it('should send webhook with correct payload', async () => {
    const briefData = { id: 'brief-123', gameName: 'Test Game' };
    
    await service.sendBriefWebhook(briefData);
    
    expect(httpService.axiosRef.post).toHaveBeenCalledWith(
      'http://localhost:5678/webhook',
      briefData,
      expect.any(Object),
    );
  });
});
```

### 2. Integration Test with BriefsService

```typescript
describe('BriefsService', () => {
  it('should trigger webhook after creating brief', async () => {
    const webhookSpy = jest.spyOn(webhookService, 'sendBriefWebhook');
    
    await briefsService.create(createBriefDto, 'user-123');
    
    expect(webhookSpy).toHaveBeenCalledWith(
      expect.objectContaining({ id: expect.any(String) }),
    );
  });
});
```

### 3. Manual Test

1. Set `N8N_WEBHOOK_URL` in `.env`
2. Start backend
3. Create brief via frontend or API
4. Check backend logs for webhook success/failure
5. Check n8n execution log
6. Check Google Sheets for new row

---

## Security Considerations

### 1. Webhook Authentication (Optional)

If you want to secure the webhook:

```typescript
async sendBriefWebhook(briefData: any): Promise<void> {
  const webhookSecret = this.configService.get<string>('N8N_WEBHOOK_SECRET');
  
  await this.httpService.axiosRef.post(this.webhookUrl, briefData, {
    headers: {
      'Content-Type': 'application/json',
      'X-Webhook-Secret': webhookSecret,
    },
  });
}
```

In n8n, verify the header:

```javascript
// In n8n Webhook node
const expectedSecret = $env.WEBHOOK_SECRET;
const receivedSecret = $headers['x-webhook-secret'];

if (receivedSecret !== expectedSecret) {
  throw new Error('Invalid webhook secret');
}
```

### 2. HTTPS in Production

For production:
- Use HTTPS webhook URL
- Configure n8n with SSL certificate
- Encrypt sensitive data in payload

### 3. Data Sanitization

Remove sensitive fields before sending:

```typescript
const sanitizedPayload = {
  ...briefData,
  // Remove internal fields if needed
};
```

---

## Future Improvements

### 1. Webhook Response Handling

Currently, we don't wait for n8n response. Future improvement:

```typescript
async sendBriefWebhook(briefData: any): Promise<{ success: boolean; briefId: string }> {
  try {
    const response = await this.httpService.axiosRef.post(this.webhookUrl, briefData);
    return { success: true, briefId: briefData.id };
  } catch (error) {
    return { success: false, briefId: briefData.id };
  }
}

// In BriefsService:
const webhookResult = await this.webhookService.sendBriefWebhook(briefPayload);
if (webhookResult.success) {
  // Update brief status to 'processing'
  await this.briefRepository.update(brief.id, { status: 'processing' });
}
```

### 2. Status Updates from n8n

n8n could call back to update brief status:

```typescript
// New endpoint in BriefsController
@Post('briefs/:id/status')
@UseGuards(JwtAuthGuard)
async updateStatus(
  @Param('id') id: string,
  @Body() dto: { status: string; webhookSecret: string },
) {
  // Verify webhook secret
  // Update brief status
}
```

### 3. Retry Queue

Implement Bull queue for reliable webhook delivery with retries.

### 4. Webhook Batching

Batch multiple briefs into single webhook call for efficiency.

### 5. Event-Driven Architecture

Use message broker (RabbitMQ/Kafka) instead of direct HTTP webhook.

---

## Summary

### Implementation Checklist

- [ ] Create `WebhookService` in `/BE/src/common/webhook.service.ts`
- [ ] Add `HttpModule` to `AppModule`
- [ ] Register `WebhookService` as provider
- [ ] Inject `WebhookService` in `BriefsService`
- [ ] Replace TODO comment with webhook call
- [ ] Add `N8N_WEBHOOK_URL` to `.env`
- [ ] Test webhook with curl
- [ ] Test with brief creation via frontend
- [ ] Verify Google Sheets integration
- [ ] Add logging and monitoring

### Key Decisions

1. **Non-blocking webhook** - Better UX, more reliable
2. **Fire-and-forget** - Simpler for MVP, can upgrade to queue later
3. **10 second timeout** - Balances reliability and performance
4. **No retries** - Logs errors, manual review acceptable for MVP
5. **Full payload** - Send complete brief data for flexibility

### Trade-offs

| Decision | Pro | Con |
|----------|-----|-----|
| Non-blocking | Better UX | No immediate feedback |
| Fire-and-forget | Simple | No automatic retry |
| No retries | Faster | Lower success rate |
| Full payload | Flexible | Larger payload size |

### Recommended Path

**MVP:** Fire-and-forget webhook with logging

**V2:** Add retry logic and status updates

**V3:** Implement job queue with Bull

**V4:** Event-driven architecture with message broker
