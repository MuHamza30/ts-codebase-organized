import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PayPalController } from './paypal.controller';
import { PayPalService } from './paypal.service';

@Module({
  imports: [HttpModule],
  controllers: [PayPalController],
  providers: [PayPalService],
  exports: [PayPalService],
})
export class PayPalModule {}

