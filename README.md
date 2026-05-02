# Welcome to your CDK TypeScript project

This is a blank project for CDK development with TypeScript.

The `cdk.json` file tells the CDK Toolkit how to execute your app.

050752610240

## Useful commands

* `npm run build`   compile typescript to js
* `npm run watch`   watch for changes and compile
* `npm run test`    perform the jest unit tests
* `npx cdk deploy`  deploy this stack to your default AWS account/region
* `npx cdk diff`    compare deployed stack with current state
* `npx cdk synth`   emits the synthesized CloudFormation template

## Init Project
* Make project directory 
* `cdk init app --language typescript` create app
* `cdk diff` check difference
* `cdk synth` confirm the infrastructure
* `cdk bootstrap` first time need the bootstrap to set the the template
* `cdk deploy` deploy the app to aws

## Decomposition Strategy
* Chat Microservice 


## Overall Architecture, ER Diagram
* [Link](https://app.diagrams.net/?src=about#G1pv_IfcVrDVkfP3qEMpDh1MFzmAcBvFH_#%7B%22pageId%22%3A%227naQrotZWy2V6kmJrXbt%22%7D)

## Microservice - 01
### Chat Microservice
* Use case - Realtime bidirectional connection for chat by user to customer service (only premium users)
* Detail - User request for a chat by click on chat with customer care button (chat request valid for 5 minutes after it will auto reject), customer care admin will get notification, can accept/reject chat within 5 minutes, if accept both can do chat. If any chat will not continue for 5 minutes it will auto disconnect.
* Web Socket Connection - (routes | $connect, $disconnect, $default, chat)
* Data Modeling Access Patterns
 - 1. Request chat ( Get one available chat person | randomly select | validate premium user )
 - 2. Accept chat ( Get all chat requests | accept & connect one request )
 - 3. Do chat
 - 4. End chat ( update the chat duration, user details)

 ## Mocroservices - 02
 ### Auth service
 * Dynamo DB TTL for expire tokens


 ## Steps for Data Modeling
 1. Understand your application
 2. ER design
 3. Write out all of your access patterns (API-centric approach | chart -> Entity, Access Pattern, Index, Parameters, Notes)
 4. Model your primary key structure (entity chart -> simple or composite primary key -> Design for Uniqueness (USER#mobileNumber as a PK) -> Design for Access Patterns (use prefixes like STATUS#true# in a Sort Key))
 5. Satisfy additional access patterns with secondary indexes and streams
 ----- BONUS -----
 6. Strong or Eventual consistency
 7. TTL needed ?
 8. Decide transactional reads/writes
 9. Single table or multi (future flexibility , graphQL)

 ## Dynamo principles
 1. Consider what your client will know at read time (CreatedAt timestamp into their PK)
 2. Use primary key prefixes to distinguish between entity types (PK : CUSTOMER#<CustomerId>, SK: METADATA#<CustomerId>)

 ## Dynamo Limits
 1. - A single DynamoDB item is limited to 400KB of data
 2. - Query and Scan will read a maximum of 1MB of data | Do pagination
 3. - A single partition can have a maximum of 3000 RCU or 1000 WCU per second | Do sharding
 4. - LSI, a single item collection cannot be larger than 10GB | partition size limit is not a problem for GSI

 ## Dynamo Features & Use cases
 1. ScanIndexForward | Get most recent items
 2. ConsistentRead | Get available (accurate) products list
 3. ReturnValues | get incremented counter (ALL_OLD, UPDATED_OLD, ALL_NEW, UPDATED_NEW)
 4. ReturnConsumedCapacity | Additional data like RCU, WCU (help for test & cost)
 5. ReturnItemCollectionMetrics | on all write-based API calls. on response, check the size of the altered item collection.

 ## Dynamo Expressions
1. Key Condition Expressions
2. Filter Expressions
3. Projection Expressions
4. Condition Expressions | (Preventing overwrites, Limiting in-progress items, Asserting user permissions on an item, Checks across multiple items)
5. Update Expressions

## From modeling to implementation
1. Separate application attributes from your indexing attributes (remove PK, SK)
2. Implement your data model at the very boundary of your application (form object)
3. Don’t reuse attributes across multiple indexes
4. Add a 'Type' attribute to every item (eg: User, Order, SensorReading)
5. Write scripts to help debug access patterns (eg: dev check available prizes in cli without touching aws console)
6. Shorten attribute names to save storage (eg: firstName -> fn | recommend for largest tables)



## ------------------------------------------Strategies------------------------------------------


### one-to-many relationships (E-commerce: A single customer may make multiple orders overtime)
1. Denormalization by using a complex attribute - A single Customer can have multiple mailing addresses to which they may ship items
- Q1 - Do you have any access patterns based on the values in the complex attribute? | we don’t have any access patterns like, Fetch a Customer by his or her mailing address | Given these needs, it’s fine for us to save them in a complex attribute.
- Q2 - Is the amount of data in the complex attribute unbounded? | cannot exceed 400KB of data

2. Denormalization by duplicating data - Get author’s biographical information when retrieving details about the book. | How can we solve this? | include the Author’s biographical information on each Book item
- Q1 - Is the duplicated information immutable? | example is essentially immutable
- Q2 - If the data does change, how often does it change and how many items include the duplicated information? | If the data changes fairly infrequently and the denormalized items are read a lot, it may be OK to duplicate to save money
- Problem - only duplicated the data across three items, easy to find and update those items when the data changes. data is copied across thousands of items, it can be a real chore to discover and update each of those items, greater risk of data inconsistency.

3. Composite primary key + the Query API action - Retrieve all Products in an Order (PK : ORDER#1234 + Query)
4. Secondary index + the Query API action - Retrieve all Orders for a specific Product (GSI1PK: PROD#XYZ + Query)
5. Composite sort keys with hierarchical data - Retrieve products by Category hierarchy (PK: STORE#123 + SK begins_with('APPAREL#MENS#SHIRTS')) | The hierarchy is:Department (Apparel) -> Category (Mens) -> Sub-Category (Shirts) -> ProductID

### many-to-many relationships (Ecommerce: single customer buy multiple products, vice versa)
1. Shallow duplication - Eg: Storing the ProductName, ID inside the Order item | 400KB limitation, duplicated information is immutable

2. Adjacency list - Eg: A "Relationship" item that links Customer and Product. | Fetch Customer Detail & products they have ( PK : CUSTOMER#123, SK: CUSTOMER#123 + SK : PRODUCT#987 ) & Add a global secondary index Flips the composite key elements | Fetch Product details & the customers they bought (PK: PRODUCT#987, SK: PRODUCT#987 + CUSTOMER#123) 

3. Materialized graph - Eg: If you have a "Frequently Bought Together" feature, you might store a list of the Top 3 related product IDs directly inside a Map or List attribute on the main Product item.

4. Normalization & multiple requests - Eg: Customer Like Products and vice versa (Only when the related data changes constantly and must be 100% accurate.)

### Filtering

1. Filtering with the partition key - Good for initial segmentation of data into smaller groups

2. Filtering with the sort key - Good for grabbing smaller subsets (e.g. timerange) | E-commerce orders

3. Composite sort key - Good for filtering on multiple fields | (e.g.: "Give me all CANCELLED orders between July 1, 2018 and September 30, 2025". | PK: CUSTOMER#123, SK: CANCELLED#2025-01-01 | use key condfition exprenssion in range)
- The composite sort key pattern works well when the following statements are true:
* S1 - You always want to filter on two or more attributes in a particular access pattern.
* S2 - One of the attributes is an enum-like value.

4. Sparse indexes - Good for providing a global filter on a set of data | Deals example
- This shows up most clearly in two situations:
* S1 - Filtering within an entity type based on a particular condition
* S2 - Projecting a single type of entity into a secondary index

5. Filter expressions - Good for removing a few extraneous items from a narrow result set | GitHub example
6. Client-side filtering - Good for flexible filtering and sorting on a small (<1MB) set of data

### Sorting

1. Using KSUIDs for sortable, unique IDs - Good for unique identifiers that still need sorted chronologically | GitHub migration
example

2. Sorting on changing attributes - Use secondary indexes to avoid delete + create workflow | Leaderboards; most recently updated

3. Ascending vs. descending - we can add a # prefix to our Reading items | Consider the order in which you’ll access items when modeling relations

4. Two relational access patterns in a single item collection - Save money on secondary indexes by reusing an item collection

5. Zero-padding with numbers | If sorting with integers, make sure to zero-pad if numbers are represented | GitHub example in a string

## Migration

1. Adding new attributes to an existing entity - Lazily add attributes | GitHub Migration (Codes of Conduct)

2. Adding a new entity without relations - Write items to new item collection

3. Adding a new entity type into an existing item collection - Model items to go to existing item collection | GitHub Migratio (Gists)

4. Adding a new entity type into a new item collection - Update existing items to add new attributes. Model new items into same item collection | GitHub Migration (Apps)

5. Joining existing items into a new item collection - Update existing items to add new attributes. | GitHub Migration (Issues & Pull Requests)


## Bonus
1. Ensuring uniqueness on two or more attributes - Create a tracking item and use DynamoDB Transactions | E-commerce example (Users with unique email and username) 

2. Handling sequential IDs - Track current ID in attribute. Increment that attribute and use returned value to create new item. | GitHub Issues & Pull Requests

3. Pagination - Build pagination elements into URL structure | E-commerce orders

4. Singleton items - Use for tracking global state or for assembling a meta view | Deals example

5. Reference counts - Use a transaction to maintain a count of related items on a parent item | Deals example; GitHub example

## --------------------------------------------------------------------------------------------------

## ----------------------------------------- USE CASES ----------------------------------------------

### Building an e-commerce application

- customer management and order management
- ThriftBooks.com

1. Account Overview page:
- page includes information about the user, such as the user’s email address
- paginated list of the most recent orders from the user (order date, order number, order status, number of items, and total cost) | doesn’t include information about the individual items | mutable - order status

2. Order Detail page: 
- all information about the order, including the summary information
- order and the payment and shipping information

3. Addresses page:
- customers to save addresses ("Home", "Parents' House")
- customer can save multiple addresses

4. Additional Info:
- customer is identified by their username
- customer is also required to give an email address when signing up
- There cannot be two customers with the same username
- cannot sign up for two accounts with the same email address


## ----------------------------------------------------------------------------------------------------

## ---------------------------------------- ARCHITECTURE & INFRASTRUCTURE -----------------------------


### IAM - User Groups, Roles, Policies

- Create Group Admin,  | Add users manually in the relavant groups
- Manually enable MFA for each user as the security practice
- Policy types = I AM based policies, Resource based policies, Permission boundaries, SCP, Session policies
- Enable permission boundry for each based on the usecase (Eg: mino admin full access but cannot create user)

* Requirements & Solutions

- A selected group of users only should be allowed to change their passwords | create a group for the users and apply a permissions policy that grants the iam:ChangePassword API Permission
- An Amazon EC2 instance must be delegated with permissions to an Amazon DynamoDB table | create a role, assign a permissions policy to the role that grants access to the DynamoDB
- A company has created their first AWS account. They need to assign permissions to users based on job function. | use the AWS managed policies. And those can be aligned with specific common job functions.
- A solutions architect needs to restrict access to an AWS service based on the source IP address of the requester | create an IAM permissions policy and use the condition element to control access based on source IP address
- A developer needs to make programmatic API calls from the AWS CLI. | instruct the developer to create a set of access keys and use those for any programmatic access.
- A group of users require full access to all Amazon EC2 API actions. | create a permissions policy that uses a wildcard for the action element relating to EC2. And that would look like the (ec2:*)

### EC2

- Network Interfaces (Elastic Network Interface, Elastic Network Adapter, Elastic Fabric Adapter)
- Family (General purpose, Compute optimized, Memory optimized, Storage optimized, GPU instances)
- Storage - EBS, Instance store
- EBS Volume Types (gp3, gp2, io1, io2 - SSD | & | st1, sc1 - HDD)

## ----------------------------------------------------------------------------------------------------

* ER Diaram
[Link](https://app.diagrams.net/?src=about#G1pv_IfcVrDVkfP3qEMpDh1MFzmAcBvFH_#%7B%22pageId%22%3A%22pKeARA3KXxpbwT3B1IxN%22%7D)

* Data Modelling
[Link](https://docs.google.com/spreadsheets/d/1yykHnV0g9YQegBfBtbuAcrJB_sh_f_Sf8HSKpmLGAmA/edit?gid=746667374#gid=746667374)