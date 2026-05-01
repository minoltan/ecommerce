import { RemovalPolicy } from "aws-cdk-lib";
import { AttributeType, BillingMode, ITable, Table } from "aws-cdk-lib/aws-dynamodb";
import { Construct } from "constructs";

export class EcommerceDatabase extends Construct {

    public readonly chatTable: ITable;

    constructor(scope: Construct, id: string) {
        super(scope, id);
      
         //chat table
         this.chatTable = this.createChatTable();
    }

    // Chat DynamoDb Table Creation
    // chat : PK: id , SK: timestamp -- message - sender - timestamp
    private createChatTable() : ITable {
      const productTable = new Table(this, 'chat', {
        partitionKey: {
          name: 'PK',
          type: AttributeType.STRING
        },
        sortKey: {
          name: 'SK',
          type: AttributeType.STRING
        },
        tableName: 'chat',
        removalPolicy: RemovalPolicy.DESTROY,
        billingMode: BillingMode.PAY_PER_REQUEST
      });
      return productTable;
    }

  
    
}

