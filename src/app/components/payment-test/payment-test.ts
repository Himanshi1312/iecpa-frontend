// paypal-button.component.ts
import { Component, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

declare const paypal: any;

@Component({
  selector: 'app-payment-test',
  imports: [],
  templateUrl: './payment-test.html',
  styleUrl: './payment-test.css'
})
export class PaymentTest implements AfterViewInit {
  ngAfterViewInit(): void {
    paypal.Buttons({
      style: {
        layout: 'vertical',
        color:  'gold',
        shape:  'rect',
        label:  'paypal'
      },
      createOrder: (data: any, actions: any) => {
        return actions.order.create({
          purchase_units: [{
            amount: {
              value: '10.00' // 🔁 Set your product price
            }
          }]
        });
      },
      onApprove: (data: any, actions: any) => {
        return actions.order.capture().then((details: any) => {
          alert(`Transaction completed by ${details.payer.name.given_name}`);
          // ✅ Optionally, send the transaction info to your backend
        });
      },
      onError: (err: any) => {
        console.error('PayPal error', err);
      }
    }).render('#paypal-button-container');
  }
}
