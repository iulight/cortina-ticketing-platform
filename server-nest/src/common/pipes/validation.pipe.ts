/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
  Type,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

@Injectable()
export class ValidationPipe implements PipeTransform {
  async transform(value: unknown, metadata: ArgumentMetadata) {
    if (!metadata.type || metadata.type !== 'body') {
      return value;
    }

    const metatype = metadata.metatype as Type;

    const object = plainToInstance(metatype, value);

    if (typeof object !== 'object' || object === null) {
      return value;
    }

    const errors = await validate(object);

    if (errors.length > 0) {
      const messages: Record<string, string> = {};

      for (const error of errors) {
        const constraints = error.constraints;
        if (constraints) {
          messages[error.property] = Object.values(
            constraints as Record<string, string>,
          ).join(', ');
        }
      }

      throw new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        errors: messages,
      });
    }

    return object;
  }
}
