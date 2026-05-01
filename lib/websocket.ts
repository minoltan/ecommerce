import { Construct } from "constructs";
import { WebSocketApi, WebSocketStage } from 'aws-cdk-lib/aws-apigatewayv2';
import { WebSocketLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import { IFunction } from 'aws-cdk-lib/aws-lambda';

interface EcommerceWebSocketProps {
    webSocketHandler: IFunction;
}

export class EcommerceWebSocket extends Construct {

    public readonly webSocketApi: WebSocketApi;
    public readonly webSocketStage: WebSocketStage;

    constructor(scope: Construct, id: string, props: EcommerceWebSocketProps) {
        super(scope, id);

        // Create WebSocket integrations using the same handler
        const connectIntegration = new WebSocketLambdaIntegration(
            'ConnectIntegration',
            props.webSocketHandler
        );

        const disconnectIntegration = new WebSocketLambdaIntegration(
            'DisconnectIntegration',
            props.webSocketHandler
        );

        const defaultIntegration = new WebSocketLambdaIntegration(
            'DefaultIntegration',
            props.webSocketHandler
        );

        // Create WebSocket API
        this.webSocketApi = new WebSocketApi(this, 'ChatWebSocketApi', {
            apiName: 'Chat WebSocket Service',
            description: 'WebSocket API for real-time chat',
            connectRouteOptions: {
                integration: connectIntegration,
            },
            disconnectRouteOptions: {
                integration: disconnectIntegration,
            },
            defaultRouteOptions: {
                integration: defaultIntegration,
            },
        });

        // Add custom route for chat (matching your handler's route)
        this.webSocketApi.addRoute('chat', {
            integration: new WebSocketLambdaIntegration(
                'chatIntegration',
                props.webSocketHandler
            ),
        });

        // Create WebSocket stage
        this.webSocketStage = new WebSocketStage(this, 'ChatWebSocketStage', {
            webSocketApi: this.webSocketApi,
            stageName: 'prod',
            autoDeploy: true,
        });

        // Grant the Lambda function permission to post to connections
        this.webSocketApi.grantManageConnections(props.webSocketHandler);
    }

    public getWebSocketUrl(): string {
        return this.webSocketStage.url;
    }

    public getWebSocketApiId(): string {
        return this.webSocketApi.apiId;
    }

    public getWebSocketStage(): string {
        return this.webSocketStage.stageName;
    }
}