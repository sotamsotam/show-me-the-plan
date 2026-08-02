export default {
  '0 3 * * *': async ({ strapi }) => {
    try {
      const { expireDueSubscriptions } = await import('../src/services/subscription');
      const expired = await expireDueSubscriptions(strapi);

      if (expired > 0) {
        strapi.log.info(`[cron] Marked ${expired} subscriptions as expired`);
      }
    } catch (error) {
      strapi.log.error('[cron] Failed to expire subscriptions', error);
    }
  },
  '* * * * *': async ({ strapi }) => {
    try {
      const { processDueNotifications } = await import('../src/services/notification-dispatch');
      const result = await processDueNotifications(strapi);

      if (result.processed > 0) {
        strapi.log.info(
          `[cron] Study notifications processed=${result.processed} pushed=${result.pushed} skipped=${result.skipped} deliveries=${result.pushDeliveries}`
        );
      }
    } catch (error) {
      // develop 중 dist 재컴파일 타이밍에 모듈이 잠깐 없을 수 있음 — 프로세스를 죽이지 않음
      strapi.log.error('[cron] Failed to process due notifications', error);
    }
  },
};
