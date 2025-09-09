import { z } from "zod";
import { ResponseFormatter } from "./response-formatter.js";

/**
 * 统一错误处理器
 */
export class ErrorHandler {
  /**
   * 处理Zod验证错误
   */
  static handleZodError(error: z.ZodError, eventType: string): any {
    const errorMessages = error.errors
      .map((err) => `${err.path.join(".")}: ${err.message}`)
      .join("\n");

    return ResponseFormatter.formatError(errorMessages, eventType);
  }

  /**
   * 处理通用错误
   */
  static handleGenericError(error: unknown): any {
    const errorObj =
      error instanceof Error
        ? error
        : new Error(error ? String(error) : "Unknown error occurred");

    return ResponseFormatter.formatGenericError(errorObj);
  }

  /**
   * 包装工具函数，提供统一的错误处理
   */
  static wrapToolHandler<T extends unknown[], R>(
    handler: (...args: T) => Promise<R> | R,
    eventType: string
  ): (...args: T) => Promise<R | any> {
    return async (...args: T): Promise<R | any> => {
      try {
        return await handler(...args);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return this.handleZodError(error, eventType);
        }
        return this.handleGenericError(error);
      }
    };
  }
}

/**
 * 错误处理装饰器函数
 */
export function withErrorHandling(eventType: string) {
  return function <T extends any[], R>(
    target: any,
    propertyName: string,
    descriptor: TypedPropertyDescriptor<(...args: T) => Promise<R> | R>
  ) {
    const method = descriptor.value!;
    descriptor.value = ErrorHandler.wrapToolHandler(method, eventType) as any;
  };
}
