import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  getGasAlertByUserId,
  upsertGasAlert,
  getTrackedWalletsByUserId,
  addTrackedWallet,
  removeTrackedWallet,
  getAutomationRulesByUserId,
  createAutomationRule,
  updateAutomationRule,
  deleteAutomationRule,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Gas Alert Router
  gasAlert: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const alert = await getGasAlertByUserId(ctx.user.id);
      return alert || null;
    }),
    set: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "thresholdGwei" in val) {
          return { thresholdGwei: (val as any).thresholdGwei as number };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ ctx, input }) => {
        await upsertGasAlert(ctx.user.id, input.thresholdGwei);
        return { success: true };
      }),
  }),

  // Tracked Wallets Router
  trackedWallets: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getTrackedWalletsByUserId(ctx.user.id);
    }),
    add: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "walletAddress" in val) {
          return {
            walletAddress: (val as any).walletAddress as string,
            label: (val as any).label as string | undefined,
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ ctx, input }) => {
        await addTrackedWallet(ctx.user.id, input.walletAddress, input.label);
        return { success: true };
      }),
    remove: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "id" in val) {
          return { id: (val as any).id as number };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        await removeTrackedWallet(input.id);
        return { success: true };
      }),
  }),

  // Automation Rules Router
  automationRules: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getAutomationRulesByUserId(ctx.user.id);
    }),
    create: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            ruleName: v.ruleName as string,
            triggerType: v.triggerType as string,
            triggerValue: v.triggerValue as number,
            targetContractAddress: v.targetContractAddress as string,
            functionSignature: v.functionSignature as string,
            parameters: v.parameters as string,
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ ctx, input }) => {
        await createAutomationRule(
          ctx.user.id,
          input.ruleName,
          input.triggerType,
          input.triggerValue,
          input.targetContractAddress,
          input.functionSignature,
          input.parameters
        );
        return { success: true };
      }),
    update: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "id" in val) {
          return val as any;
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        const { id, ...updates } = input as any;
        await updateAutomationRule(id, updates);
        return { success: true };
      }),
    delete: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "id" in val) {
          return { id: (val as any).id as number };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        await deleteAutomationRule(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
