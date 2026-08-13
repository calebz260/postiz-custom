import { Global, Injectable, Logger, Module, OnModuleInit } from '@nestjs/common';
import { TemporalService } from 'nestjs-temporal-core';
import { Connection } from '@temporalio/client';

const SEARCH_ATTRIBUTES_DEADLINE_MS = 5_000;

@Injectable()
export class TemporalRegister implements OnModuleInit {
  private readonly logger = new Logger(TemporalRegister.name);

  constructor(private _client: TemporalService) {}

  // Temporal search attribute registration is maintenance work, not a
  // prerequisite for serving requests. If Temporal is unreachable (down,
  // still starting, transient network blip), this must not take the whole
  // backend down with it, and it must fail fast instead of riding out
  // gRPC's default multi-second retry/backoff.
  async onModuleInit(): Promise<void> {
    if (process.env.TEMPORAL_TLS === 'true') {
      return;
    }
    const connection = this._client?.client?.getRawClient()
      ?.connection as Connection;

    if (!connection) {
      return;
    }

    try {
      const namespace = process.env.TEMPORAL_NAMESPACE || 'default';

      const { customAttributes } = await connection.withDeadline(
        Date.now() + SEARCH_ATTRIBUTES_DEADLINE_MS,
        () => connection.operatorService.listSearchAttributes({ namespace })
      );

      const neededAttribute = ['organizationId', 'postId'];
      const missingAttributes = neededAttribute.filter(
        (attr) => !customAttributes[attr]
      );

      if (missingAttributes.length > 0) {
        await connection.withDeadline(
          Date.now() + SEARCH_ATTRIBUTES_DEADLINE_MS,
          () =>
            connection.operatorService.addSearchAttributes({
              namespace,
              searchAttributes: missingAttributes.reduce((all, current) => {
                // @ts-ignore
                all[current] = 1;
                return all;
              }, {}),
            })
        );
      }
    } catch (error) {
      this.logger.warn(
        `Skipping Temporal search attributes registration, Temporal is unreachable: ${
          (error as Error)?.message || error
        }`
      );
    }
  }
}

@Global()
@Module({
  imports: [],
  controllers: [],
  providers: [TemporalRegister],
  get exports() {
    return this.providers;
  },
})
export class TemporalRegisterMissingSearchAttributesModule {}
