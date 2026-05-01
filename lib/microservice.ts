import { ITable } from "aws-cdk-lib/aws-dynamodb";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction, NodejsFunctionProps } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import { join } from "path";

interface EcommerceMicroservicesProps {
    chatTable: ITable;
}

export class EcommerceMicroservices extends Construct {
  public readonly chatMicroservice: NodejsFunction;
  

  constructor(scope: Construct, id: string, props: EcommerceMicroservicesProps) {
    super(scope, id);

    // chat microservices
    this.chatMicroservice = this.createChatFunction(props.chatTable);
  
  }

  private createChatFunction(chatTable: ITable) : NodejsFunction {
    const nodeJsFunctionProps: NodejsFunctionProps = {
      bundling: {
        externalModules: [
          'aws-sdk'
        ]
      },
      environment: {
        PRIMARY_KEY: 'id',
        DYNAMODB_TABLE_NAME: chatTable.tableName,
        REGION: 'ap-southeast-1',
      },
      runtime: Runtime.NODEJS_22_X
    }

    // Chat microservices lambda function
    const chatFunction = new NodejsFunction(this, 'chatLambdaFunction', {
      entry: join(__dirname, `/../src/chat/index.js`),
      ...nodeJsFunctionProps,
    });

    chatTable.grantReadWriteData(chatFunction); 
    return chatFunction;
  }



}