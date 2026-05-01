import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { EcommerceDatabase } from './database';
import { EcommerceMicroservices } from './microservice';
import { EcommerceWebSocket } from './websocket';

export class EcommerceStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const database = new EcommerceDatabase(this, 'Database');

    const microservices = new EcommerceMicroservices(this, 'Microservices', {
      chatTable: database.chatTable
    });

    const webSocketApi = new EcommerceWebSocket(this, 'WebSocketApi', {
      webSocketHandler: microservices.chatMicroservice
    });

  }
}
