import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';

export function createAdminGroup(scope: Construct): iam.Group {
  const adminGroup = new iam.Group(scope, 'AdminGroup', {
    groupName: 'Admins',
  });
  adminGroup.addManagedPolicy(iam.ManagedPolicy.fromAwsManagedPolicyName('AdministratorAccess'));
  return adminGroup;
}
