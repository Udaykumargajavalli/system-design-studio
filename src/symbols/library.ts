import type { SymbolCategory, SymbolDefinition } from '../types/architecture';

export const SYMBOL_CATEGORIES: SymbolCategory[] = [
  { id: 'general', label: 'General Infrastructure', defaultColor: '#38bdf8' },
  { id: 'databases', label: 'Databases', defaultColor: '#10b981' },
  { id: 'caching', label: 'Caching', defaultColor: '#ef4444' },
  { id: 'messaging', label: 'Messaging & Streaming', defaultColor: '#f59e0b' },
  { id: 'cloud-aws', label: 'Cloud · AWS', defaultColor: '#f97316' },
  { id: 'cloud-azure', label: 'Cloud · Azure', defaultColor: '#3b82f6' },
  { id: 'cloud-gcp', label: 'Cloud · Google Cloud', defaultColor: '#06b6d4' },
  { id: 'devops', label: 'DevOps & Infrastructure', defaultColor: '#6366f1' },
  { id: 'ml', label: 'Machine Learning', defaultColor: '#a855f7' },
  { id: 'genai', label: 'Generative AI & RAG', defaultColor: '#ec4899' },
  { id: 'observability', label: 'Observability', defaultColor: '#14b8a6' },
  { id: 'apps', label: 'Apps, Social & E-commerce', defaultColor: '#0ea5e9' },
  { id: 'boundaries', label: 'Architecture Boundaries', defaultColor: '#64748b' },
  { id: 'shapes', label: 'Generic Shapes', defaultColor: '#94a3b8' },
  { id: 'custom', label: 'Custom Symbols', defaultColor: '#38bdf8' },
];

export const BUILTIN_SYMBOLS: SymbolDefinition[] = [
  // ================= GENERAL INFRASTRUCTURE =================
  { id: 'gen-user', name: 'User', category: 'general', kind: 'component', icon: 'User', color: '#38bdf8', description: 'End user / actor', tags: ['actor', 'person', 'end user'] },
  { id: 'gen-user-group', name: 'User Group', category: 'general', kind: 'component', icon: 'Users', color: '#a855f7', description: 'Multiple users / team', tags: ['users', 'group', 'team', 'actors', 'audience'] },
  { id: 'gen-mobile', name: 'Mobile App', category: 'general', kind: 'component', icon: 'Smartphone', color: '#38bdf8', description: 'iOS / Android client', tags: ['ios', 'android', 'app'] },
  { id: 'gen-web', name: 'Web Application', category: 'general', kind: 'component', icon: 'Globe', color: '#38bdf8', description: 'Browser SPA / web client', tags: ['browser', 'frontend', 'react'] },
  { id: 'gen-client', name: 'Client', category: 'general', kind: 'component', icon: 'Monitor', color: '#38bdf8', description: 'Desktop or API client', tags: ['frontend', 'consumer'] },
  { id: 'gen-server', name: 'Server', category: 'general', kind: 'component', icon: 'Server', color: '#60a5fa', description: 'Compute host / node', tags: ['host', 'machine', 'compute'] },
  { id: 'gen-backend', name: 'Backend Service', category: 'general', kind: 'component', icon: 'Cpu', color: '#60a5fa', description: 'Core application service', tags: ['service', 'server', 'app'] },
  { id: 'gen-microservice', name: 'Microservice', category: 'general', kind: 'component', icon: 'Boxes', color: '#818cf8', description: 'Autonomous domain service', tags: ['ms', 'service', 'ddd'] },
  { id: 'gen-api', name: 'API', category: 'general', kind: 'component', icon: 'Webhook', color: '#38bdf8', description: 'REST / gRPC / GraphQL API', tags: ['rest', 'grpc', 'endpoint'] },
  { id: 'gen-graphql', name: 'GraphQL API', category: 'general', kind: 'component', icon: 'svg:graphql', color: '#e879f9', description: 'GraphQL endpoint', tags: ['api', 'schema', 'federation'] },
  { id: 'gen-api-gw', name: 'API Gateway', category: 'general', kind: 'component', icon: 'Route', color: '#38bdf8', description: 'Routing, auth & rate limit', tags: ['gateway', 'kong', 'proxy', 'edge'] },
  { id: 'gen-lb', name: 'Load Balancer', category: 'general', kind: 'component', icon: 'Scale', color: '#2dd4bf', description: 'L4/L7 traffic distribution', tags: ['alb', 'nlb', 'haproxy', 'traffic'] },
  { id: 'gen-reverse-proxy', name: 'Reverse Proxy', category: 'general', kind: 'component', icon: 'svg:nginx', color: '#22c55e', description: 'Nginx / Envoy proxy', tags: ['nginx', 'envoy', 'traefik', 'proxy'] },
  { id: 'gen-cdn', name: 'CDN', category: 'general', kind: 'component', icon: 'CloudLightning', color: '#06b6d4', description: 'Edge caching & delivery', tags: ['cloudflare', 'fastly', 'edge'] },
  { id: 'gen-dns', name: 'DNS', category: 'general', kind: 'component', icon: 'Compass', color: '#0ea5e9', description: 'Domain name resolution', tags: ['route53', 'domain', 'nameserver'] },
  { id: 'gen-firewall', name: 'Firewall / WAF', category: 'general', kind: 'component', icon: 'Shield', color: '#f43f5e', description: 'Network & app security', tags: ['waf', 'security', 'ddos'] },
  { id: 'gen-service-disc', name: 'Service Discovery', category: 'general', kind: 'component', icon: 'Radar', color: '#818cf8', description: 'Consul / etcd / registry', tags: ['consul', 'etcd', 'zookeeper', 'mesh'] },
  { id: 'gen-service-mesh', name: 'Service Mesh', category: 'general', kind: 'component', icon: 'Network', color: '#10b981', description: 'Istio / Linkerd / Envoy mesh', tags: ['mesh', 'istio', 'linkerd', 'envoy', 'mtls', 'sidecar'] },
  { id: 'gen-auth', name: 'Auth / OAuth / SSO', category: 'general', kind: 'component', icon: 'KeyRound', color: '#f59e0b', description: 'OAuth 2.0, OIDC & JWT', tags: ['auth', 'oauth', 'oidc', 'sso', 'jwt', 'login', 'security'] },
  { id: 'gen-iam', name: 'Identity & IAM', category: 'general', kind: 'component', icon: 'ShieldCheck', color: '#f43f5e', description: 'RBAC, policies & access', tags: ['iam', 'rbac', 'okta', 'auth0', 'security', 'identity'] },
  { id: 'gen-rate-limiter', name: 'Rate Limiter', category: 'general', kind: 'component', icon: 'Gauge', color: '#f97316', description: 'Token bucket / throttling', tags: ['throttle', 'quota', 'ddos', 'limit', 'gateway'] },
  { id: 'gen-scheduler', name: 'Scheduler / Cron', category: 'general', kind: 'component', icon: 'Clock', color: '#eab308', description: 'Timed & recurring jobs', tags: ['cron', 'job', 'airflow', 'timer', 'scheduled'] },
  { id: 'gen-worker', name: 'Background Worker', category: 'general', kind: 'component', icon: 'Settings2', color: '#818cf8', description: 'Async task processor', tags: ['worker', 'celery', 'sidekiq', 'job', 'async'] },
  { id: 'gen-notification', name: 'Notification Service', category: 'general', kind: 'component', icon: 'Bell', color: '#ec4899', description: 'Push, in-app & webhooks', tags: ['push', 'alerts', 'fcm', 'apns', 'notify'] },
  { id: 'gen-email-sms', name: 'Email / SMS Service', category: 'general', kind: 'component', icon: 'Send', color: '#38bdf8', description: 'SES / SendGrid / Twilio', tags: ['email', 'sms', 'twilio', 'sendgrid', 'ses'] },
  { id: 'gen-payment', name: 'Payment Gateway', category: 'general', kind: 'component', icon: 'Shield', color: '#22c55e', description: 'Stripe / billing & payouts', tags: ['stripe', 'billing', 'checkout', 'payments', 'pci'] },
  { id: 'gen-object-storage', name: 'Object Storage', category: 'general', kind: 'component', icon: 'Archive', color: '#10b981', description: 'S3 / MinIO / GCS buckets', tags: ['s3', 'minio', 'blob', 'files', 'storage'] },
  { id: 'gen-file-storage', name: 'File Storage', category: 'general', kind: 'component', icon: 'HardDrive', color: '#14b8a6', description: 'NFS / EFS / shared disk', tags: ['efs', 'nfs', 'disk', 'volume', 'storage'] },
  { id: 'gen-secrets', name: 'Secrets Manager', category: 'general', kind: 'component', icon: 'Lock', color: '#f43f5e', description: 'Vault / KMS / API keys', tags: ['vault', 'kms', 'secrets', 'keys', 'security'] },
  { id: 'gen-config', name: 'Config Service', category: 'general', kind: 'component', icon: 'Sliders', color: '#64748b', description: 'Feature flags & config', tags: ['flags', 'launchdarkly', 'config', 'params'] },
  { id: 'gen-session', name: 'Session Store', category: 'general', kind: 'component', icon: 'KeyRound', color: '#ef4444', description: 'User tokens & sessions', tags: ['session', 'cookie', 'jwt', 'auth'] },
  { id: 'gen-audit', name: 'Audit Log', category: 'general', kind: 'component', icon: 'ScrollText', color: '#64748b', description: 'Immutable compliance logs', tags: ['audit', 'compliance', 'soc2', 'history'] },
  { id: 'gen-circuit-breaker', name: 'Circuit Breaker', category: 'general', kind: 'component', icon: 'Split', color: '#f97316', description: 'Fault isolation & retry', tags: ['resilience', 'retry', 'fallback', 'timeout'] },
  { id: 'gen-health-check', name: 'Health Check', category: 'general', kind: 'component', icon: 'CheckCircle2', color: '#22c55e', description: 'Liveness & readiness probes', tags: ['health', 'probe', 'uptime', 'ping'] },
  { id: 'gen-search', name: 'Search Engine', category: 'general', kind: 'component', icon: 'Search', color: '#eab308', description: 'Full-text & faceted search', tags: ['search', 'algolia', 'meilisearch', 'solr', 'index'] },
  { id: 'gen-external-api', name: 'External API', category: 'general', kind: 'component', icon: 'Globe', color: '#94a3b8', description: '3rd-party / partner service', tags: ['third-party', 'saas', 'partner', 'vendor', 'external'] },
  { id: 'gen-iot', name: 'IoT Device', category: 'general', kind: 'component', icon: 'Cpu', color: '#06b6d4', description: 'Sensors, edge & MQTT', tags: ['iot', 'mqtt', 'sensor', 'edge', 'device'] },
  { id: 'gen-admin', name: 'Admin Portal', category: 'general', kind: 'component', icon: 'LayoutDashboard', color: '#60a5fa', description: 'Internal ops dashboard', tags: ['admin', 'backoffice', 'internal', 'ui'] },
  { id: 'gen-nat-gw', name: 'NAT Gateway', category: 'general', kind: 'component', icon: 'ArrowLeftRight', color: '#0ea5e9', description: 'Outbound private egress', tags: ['nat', 'egress', 'network', 'vpc'] },
  { id: 'gen-vpn', name: 'VPN / Bastion Host', category: 'general', kind: 'component', icon: 'Lock', color: '#f59e0b', description: 'Secure private access', tags: ['vpn', 'ssh', 'bastion', 'tunnel', 'network'] },
  { id: 'gen-analytics', name: 'Analytics', category: 'general', kind: 'component', icon: 'BarChart3', color: '#8b5cf6', description: 'BI, product & event analytics', tags: ['analytics', 'bi', 'reporting', 'insights', 'stats'] },

  // ================= DATABASES =================
  { id: 'db-sql', name: 'SQL Database', category: 'databases', kind: 'component', icon: 'Database', color: '#10b981', description: 'Relational database', tags: ['rdbms', 'relational', 'acid'] },
  { id: 'db-postgres', name: 'PostgreSQL', category: 'databases', kind: 'component', icon: 'svg:postgres', color: '#3b82f6', description: 'Relational & pgvector DB', tags: ['pg', 'sql', 'relational', 'rdbms'] },
  { id: 'db-mysql', name: 'MySQL', category: 'databases', kind: 'component', icon: 'svg:mysql', color: '#0ea5e9', description: 'Relational SQL DB', tags: ['sql', 'mariadb', 'rdbms'] },
  { id: 'db-mongodb', name: 'MongoDB', category: 'databases', kind: 'component', icon: 'svg:mongodb', color: '#22c55e', description: 'Document NoSQL database', tags: ['nosql', 'document', 'json'] },
  { id: 'db-nosql', name: 'NoSQL Database', category: 'databases', kind: 'component', icon: 'Layers3', color: '#10b981', description: 'Key-value / wide-column DB', tags: ['nosql', 'non-relational'] },
  { id: 'db-cassandra', name: 'Cassandra', category: 'databases', kind: 'component', icon: 'svg:cassandra', color: '#38bdf8', description: 'Wide-column distributed DB', tags: ['nosql', 'wide-column', 'apache'] },
  { id: 'db-dynamodb', name: 'DynamoDB', category: 'databases', kind: 'component', icon: 'svg:dynamodb', color: '#3b82f6', description: 'Serverless NoSQL KV store', tags: ['aws', 'nosql', 'key-value'] },
  { id: 'db-vector', name: 'Vector Database', category: 'databases', kind: 'component', icon: 'svg:vector-db', color: '#a855f7', description: 'Embeddings & ANN search', tags: ['vector', 'embeddings', 'rag', 'milvus', 'qdrant', 'weaviate'] },
  { id: 'db-pinecone', name: 'Pinecone', category: 'databases', kind: 'component', icon: 'svg:pinecone', color: '#14b8a6', description: 'Managed vector database', tags: ['vector', 'rag', 'embeddings'] },
  { id: 'db-chroma', name: 'ChromaDB', category: 'databases', kind: 'component', icon: 'svg:chroma', color: '#f97316', description: 'Open-source vector store', tags: ['vector', 'rag', 'chroma', 'embeddings'] },
  { id: 'db-elastic', name: 'Elasticsearch', category: 'databases', kind: 'component', icon: 'svg:elastic', color: '#eab308', description: 'Search & analytics engine', tags: ['opensearch', 'search', 'lucene', 'elk'] },
  { id: 'db-graph', name: 'Graph Database', category: 'databases', kind: 'component', icon: 'Share2', color: '#ec4899', description: 'Neo4j / property graph DB', tags: ['neo4j', 'graph', 'cypher'] },
  { id: 'db-warehouse', name: 'Data Warehouse', category: 'databases', kind: 'component', icon: 'TableProperties', color: '#06b6d4', description: 'OLAP analytics warehouse', tags: ['olap', 'snowflake', 'redshift', 'analytics'] },
  { id: 'db-lake', name: 'Data Lake', category: 'databases', kind: 'component', icon: 'Archive', color: '#0284c7', description: 'Raw & curated object store', tags: ['iceberg', 'delta', 'parquet', 'storage'] },
  { id: 'db-timeseries', name: 'Time-Series DB', category: 'databases', kind: 'component', icon: 'Activity', color: '#14b8a6', description: 'InfluxDB / TimescaleDB', tags: ['timeseries', 'tsdb', 'influx', 'timescale', 'metrics'] },
  { id: 'db-clickhouse', name: 'ClickHouse', category: 'databases', kind: 'component', icon: 'BarChart3', color: '#eab308', description: 'Columnar OLAP analytics', tags: ['olap', 'columnar', 'analytics', 'fast'] },
  { id: 'db-snowflake', name: 'Snowflake', category: 'databases', kind: 'component', icon: 'Cloud', color: '#38bdf8', description: 'Cloud data platform', tags: ['warehouse', 'olap', 'analytics', 'sql'] },
  { id: 'db-sqlite', name: 'SQLite', category: 'databases', kind: 'component', icon: 'Database', color: '#64748b', description: 'Embedded local SQL DB', tags: ['embedded', 'local', 'sql', 'file'] },

  // ================= CACHING =================
  { id: 'cache-redis', name: 'Redis', category: 'caching', kind: 'component', icon: 'svg:redis', color: '#ef4444', description: 'In-memory KV, streams & pub/sub', tags: ['cache', 'in-memory', 'valkey'] },
  { id: 'cache-memcached', name: 'Memcached', category: 'caching', kind: 'component', icon: 'MemoryStick', color: '#10b981', description: 'Distributed memory cache', tags: ['cache', 'kv', 'memory'] },
  { id: 'cache-distributed', name: 'Distributed Cache', category: 'caching', kind: 'component', icon: 'Layers', color: '#f97316', description: 'Clustered cache tier', tags: ['hazelcast', 'cache', 'cluster'] },
  { id: 'cache-inmemory', name: 'In-Memory Cache', category: 'caching', kind: 'component', icon: 'Zap', color: '#fbbf24', description: 'Local L1 process cache', tags: ['l1', 'lru', 'memory', 'fast'] },

  // ================= MESSAGING & STREAMING =================
  { id: 'msg-kafka', name: 'Apache Kafka', category: 'messaging', kind: 'component', icon: 'svg:kafka', color: '#f59e0b', description: 'Distributed event streaming', tags: ['kafka', 'stream', 'events', 'topic', 'broker'] },
  { id: 'msg-queue', name: 'Message Queue', category: 'messaging', kind: 'component', icon: 'ListOrdered', color: '#f59e0b', description: 'FIFO async job queue', tags: ['queue', 'async', 'broker'] },
  { id: 'msg-rabbitmq', name: 'RabbitMQ', category: 'messaging', kind: 'component', icon: 'svg:rabbitmq', color: '#f97316', description: 'AMQP message broker', tags: ['amqp', 'broker', 'queue'] },
  { id: 'msg-event-bus', name: 'Event Bus', category: 'messaging', kind: 'component', icon: 'Cable', color: '#fbbf24', description: 'Event routing backbone', tags: ['eventbridge', 'bus', 'eda'] },
  { id: 'msg-producer', name: 'Event Producer', category: 'messaging', kind: 'component', icon: 'Send', color: '#f59e0b', description: 'Publishes events/messages', tags: ['publisher', 'writer', 'source'] },
  { id: 'msg-consumer', name: 'Event Consumer', category: 'messaging', kind: 'component', icon: 'Inbox', color: '#fb923c', description: 'Consumes & processes events', tags: ['subscriber', 'worker', 'sink'] },
  { id: 'msg-pubsub', name: 'Pub/Sub', category: 'messaging', kind: 'component', icon: 'Radio', color: '#f59e0b', description: 'Publish-subscribe topics', tags: ['topic', 'fanout', 'broadcast'] },
  { id: 'msg-stream-proc', name: 'Stream Processor', category: 'messaging', kind: 'component', icon: 'Workflow', color: '#eab308', description: 'Flink / Kafka Streams / Spark', tags: ['flink', 'spark', 'streaming', 'realtime'] },
  { id: 'msg-dlq', name: 'Dead-Letter Queue', category: 'messaging', kind: 'component', icon: 'AlertTriangle', color: '#f43f5e', description: 'Failed message isolation', tags: ['dlq', 'retry', 'poison'] },

  // ================= CLOUD: AWS =================
  { id: 'aws-ec2', name: 'AWS EC2', category: 'cloud-aws', kind: 'component', icon: 'Server', color: '#f97316', description: 'Virtual compute instances', tags: ['aws', 'compute', 'vm'] },
  { id: 'aws-lambda', name: 'AWS Lambda', category: 'cloud-aws', kind: 'component', icon: 'svg:lambda', color: '#f97316', description: 'Serverless functions', tags: ['aws', 'faas', 'serverless'] },
  { id: 'aws-ecs', name: 'AWS ECS / Fargate', category: 'cloud-aws', kind: 'component', icon: 'Container', color: '#f97316', description: 'Managed container orchestration', tags: ['aws', 'containers', 'fargate'] },
  { id: 'aws-eks', name: 'AWS EKS', category: 'cloud-aws', kind: 'component', icon: 'svg:kubernetes', color: '#f97316', description: 'Managed Kubernetes service', tags: ['aws', 'k8s', 'kubernetes'] },
  { id: 'aws-s3', name: 'AWS S3', category: 'cloud-aws', kind: 'component', icon: 'svg:bucket', color: '#22c55e', description: 'Object storage buckets', tags: ['aws', 'storage', 'bucket', 'blob'] },
  { id: 'aws-rds', name: 'AWS RDS / Aurora', category: 'cloud-aws', kind: 'component', icon: 'Database', color: '#3b82f6', description: 'Managed relational DB', tags: ['aws', 'sql', 'aurora', 'postgres'] },
  { id: 'aws-dynamodb', name: 'AWS DynamoDB', category: 'cloud-aws', kind: 'component', icon: 'svg:dynamodb', color: '#3b82f6', description: 'Managed NoSQL database', tags: ['aws', 'nosql', 'serverless'] },
  { id: 'aws-elasticache', name: 'AWS ElastiCache', category: 'cloud-aws', kind: 'component', icon: 'svg:redis', color: '#3b82f6', description: 'Managed Redis / Valkey', tags: ['aws', 'cache', 'redis'] },
  { id: 'aws-sqs', name: 'AWS SQS', category: 'cloud-aws', kind: 'component', icon: 'ListOrdered', color: '#ec4899', description: 'Managed message queue', tags: ['aws', 'queue', 'messaging'] },
  { id: 'aws-sns', name: 'AWS SNS', category: 'cloud-aws', kind: 'component', icon: 'Radio', color: '#ec4899', description: 'Pub/sub notification service', tags: ['aws', 'pubsub', 'topic'] },
  { id: 'aws-kinesis', name: 'AWS Kinesis', category: 'cloud-aws', kind: 'component', icon: 'Activity', color: '#a855f7', description: 'Real-time data streaming', tags: ['aws', 'streaming', 'events'] },
  { id: 'aws-apigw', name: 'AWS API Gateway', category: 'cloud-aws', kind: 'component', icon: 'Route', color: '#a855f7', description: 'Managed HTTP/WS APIs', tags: ['aws', 'gateway', 'rest'] },
  { id: 'aws-cloudfront', name: 'AWS CloudFront', category: 'cloud-aws', kind: 'component', icon: 'CloudLightning', color: '#a855f7', description: 'Global CDN edge network', tags: ['aws', 'cdn', 'edge'] },
  { id: 'aws-route53', name: 'AWS Route 53', category: 'cloud-aws', kind: 'component', icon: 'Compass', color: '#a855f7', description: 'Managed DNS routing', tags: ['aws', 'dns', 'routing'] },
  { id: 'aws-sagemaker', name: 'AWS SageMaker', category: 'cloud-aws', kind: 'component', icon: 'BrainCircuit', color: '#14b8a6', description: 'ML build, train & deploy', tags: ['aws', 'ml', 'training', 'hosting'] },
  { id: 'aws-bedrock', name: 'AWS Bedrock', category: 'cloud-aws', kind: 'component', icon: 'svg:llm', color: '#14b8a6', description: 'Foundation models & RAG', tags: ['aws', 'genai', 'llm'] },

  // ================= CLOUD: AZURE =================
  { id: 'az-vm', name: 'Azure Virtual Machines', category: 'cloud-azure', kind: 'component', icon: 'Server', color: '#3b82f6', description: 'Cloud compute VMs', tags: ['azure', 'compute', 'vm'] },
  { id: 'az-functions', name: 'Azure Functions', category: 'cloud-azure', kind: 'component', icon: 'Zap', color: '#0ea5e9', description: 'Event-driven serverless', tags: ['azure', 'serverless', 'faas'] },
  { id: 'az-aks', name: 'Azure AKS', category: 'cloud-azure', kind: 'component', icon: 'svg:kubernetes', color: '#3b82f6', description: 'Managed Kubernetes cluster', tags: ['azure', 'k8s', 'containers'] },
  { id: 'az-blob', name: 'Azure Blob Storage', category: 'cloud-azure', kind: 'component', icon: 'svg:bucket', color: '#0ea5e9', description: 'Unstructured object storage', tags: ['azure', 'storage', 'blob'] },
  { id: 'az-sql', name: 'Azure SQL Database', category: 'cloud-azure', kind: 'component', icon: 'Database', color: '#2563eb', description: 'Managed SQL Server DB', tags: ['azure', 'sql', 'rdbms'] },
  { id: 'az-cosmos', name: 'Azure Cosmos DB', category: 'cloud-azure', kind: 'component', icon: 'Orbit', color: '#38bdf8', description: 'Globally distributed NoSQL', tags: ['azure', 'nosql', 'multi-model'] },
  { id: 'az-redis', name: 'Azure Cache for Redis', category: 'cloud-azure', kind: 'component', icon: 'svg:redis', color: '#0ea5e9', description: 'Managed Redis cache', tags: ['azure', 'cache', 'redis'] },
  { id: 'az-servicebus', name: 'Azure Service Bus', category: 'cloud-azure', kind: 'component', icon: 'ListOrdered', color: '#3b82f6', description: 'Enterprise message broker', tags: ['azure', 'queue', 'messaging'] },
  { id: 'az-eventhubs', name: 'Azure Event Hubs', category: 'cloud-azure', kind: 'component', icon: 'Radio', color: '#60a5fa', description: 'Streaming telemetry ingress', tags: ['azure', 'kafka', 'streaming'] },
  { id: 'az-apim', name: 'Azure API Management', category: 'cloud-azure', kind: 'component', icon: 'Route', color: '#2563eb', description: 'API gateway & portal', tags: ['azure', 'gateway', 'api'] },
  { id: 'az-frontdoor', name: 'Azure Front Door', category: 'cloud-azure', kind: 'component', icon: 'CloudLightning', color: '#38bdf8', description: 'Global CDN & WAF', tags: ['azure', 'cdn', 'waf'] },
  { id: 'az-ml', name: 'Azure ML', category: 'cloud-azure', kind: 'component', icon: 'BrainCircuit', color: '#0ea5e9', description: 'ML workspace & pipelines', tags: ['azure', 'ml', 'training'] },
  { id: 'az-openai', name: 'Azure OpenAI', category: 'cloud-azure', kind: 'component', icon: 'svg:llm', color: '#38bdf8', description: 'Hosted LLM & embeddings', tags: ['azure', 'genai', 'llm', 'gpt'] },

  // ================= CLOUD: GCP =================
  { id: 'gcp-gce', name: 'Compute Engine', category: 'cloud-gcp', kind: 'component', icon: 'Server', color: '#06b6d4', description: 'GCP virtual machines', tags: ['gcp', 'google', 'vm', 'compute'] },
  { id: 'gcp-cloudrun', name: 'Cloud Run', category: 'cloud-gcp', kind: 'component', icon: 'Container', color: '#38bdf8', description: 'Serverless containers', tags: ['gcp', 'containers', 'serverless'] },
  { id: 'gcp-functions', name: 'Cloud Functions', category: 'cloud-gcp', kind: 'component', icon: 'Zap', color: '#06b6d4', description: 'Serverless event functions', tags: ['gcp', 'faas', 'serverless'] },
  { id: 'gcp-gke', name: 'GKE', category: 'cloud-gcp', kind: 'component', icon: 'svg:kubernetes', color: '#0ea5e9', description: 'Google Kubernetes Engine', tags: ['gcp', 'k8s', 'kubernetes'] },
  { id: 'gcp-gcs', name: 'Cloud Storage (GCS)', category: 'cloud-gcp', kind: 'component', icon: 'svg:bucket', color: '#22c55e', description: 'GCP object storage', tags: ['gcp', 'storage', 'bucket'] },
  { id: 'gcp-sql', name: 'Cloud SQL', category: 'cloud-gcp', kind: 'component', icon: 'Database', color: '#3b82f6', description: 'Managed Postgres / MySQL', tags: ['gcp', 'sql', 'postgres', 'mysql'] },
  { id: 'gcp-spanner', name: 'Cloud Spanner', category: 'cloud-gcp', kind: 'component', icon: 'Globe', color: '#06b6d4', description: 'Global strongly-consistent DB', tags: ['gcp', 'sql', 'distributed'] },
  { id: 'gcp-bigquery', name: 'BigQuery', category: 'cloud-gcp', kind: 'component', icon: 'svg:bigquery', color: '#38bdf8', description: 'Serverless analytics warehouse', tags: ['gcp', 'olap', 'warehouse', 'sql'] },
  { id: 'gcp-pubsub', name: 'Cloud Pub/Sub', category: 'cloud-gcp', kind: 'component', icon: 'Radio', color: '#0ea5e9', description: 'Global event messaging', tags: ['gcp', 'pubsub', 'streaming'] },
  { id: 'gcp-dataflow', name: 'Dataflow', category: 'cloud-gcp', kind: 'component', icon: 'Workflow', color: '#06b6d4', description: 'Apache Beam stream/batch', tags: ['gcp', 'etl', 'streaming'] },
  { id: 'gcp-vertex', name: 'Vertex AI', category: 'cloud-gcp', kind: 'component', icon: 'svg:gcp', color: '#14b8a6', description: 'Unified ML & GenAI platform', tags: ['gcp', 'ml', 'gemini', 'ai'] },

  // ================= DEVOPS & INFRASTRUCTURE =================
  { id: 'devops-docker', name: 'Docker', category: 'devops', kind: 'component', icon: 'svg:docker', color: '#0ea5e9', description: 'Container runtime & image', tags: ['container', 'dockerfile'] },
  { id: 'devops-k8s', name: 'Kubernetes', category: 'devops', kind: 'component', icon: 'svg:kubernetes', color: '#3b82f6', description: 'Container orchestrator', tags: ['k8s', 'orchestration'] },
  { id: 'devops-registry', name: 'Container Registry', category: 'devops', kind: 'component', icon: 'Package', color: '#6366f1', description: 'ECR / ACR / GCR / Harbor', tags: ['ecr', 'dockerhub', 'images'] },
  { id: 'devops-container', name: 'Container', category: 'devops', kind: 'component', icon: 'Container', color: '#6366f1', description: 'Isolated app container', tags: ['docker', 'oci'] },
  { id: 'devops-cicd', name: 'CI/CD Pipeline', category: 'devops', kind: 'component', icon: 'GitBranch', color: '#818cf8', description: 'Build, test & deploy automation', tags: ['github actions', 'jenkins', 'gitlab', 'deploy'] },
  { id: 'devops-git', name: 'Git Repository', category: 'devops', kind: 'component', icon: 'FolderGit2', color: '#f97316', description: 'Source code control', tags: ['github', 'gitlab', 'vcs', 'repo'] },
  { id: 'devops-pod', name: 'Kubernetes Pod', category: 'devops', kind: 'component', icon: 'Hexagon', color: '#38bdf8', description: 'Deployable K8s pod unit', tags: ['k8s', 'pod', 'workload'] },
  { id: 'devops-k8s-cluster', name: 'Kubernetes Cluster', category: 'devops', kind: 'component', icon: 'Boxes', color: '#6366f1', description: 'Control plane & worker nodes', tags: ['k8s', 'cluster', 'nodes'] },
  { id: 'devops-vm', name: 'Virtual Machine', category: 'devops', kind: 'component', icon: 'HardDrive', color: '#64748b', description: 'Virtualized OS instance', tags: ['vm', 'ec2', 'hypervisor'] },
  { id: 'devops-serverless', name: 'Serverless Function', category: 'devops', kind: 'component', icon: 'Zap', color: '#fbbf24', description: 'Event-triggered FaaS', tags: ['faas', 'lambda', 'function'] },

  // ================= MACHINE LEARNING =================
  { id: 'ml-model', name: 'ML Model', category: 'ml', kind: 'component', icon: 'Brain', color: '#a855f7', description: 'Trained predictive model', tags: ['model', 'weights', 'pytorch', 'sklearn', 'xgboost'] },
  { id: 'ml-training', name: 'Model Training', category: 'ml', kind: 'component', icon: 'TrendingUp', color: '#a855f7', description: 'Distributed training job', tags: ['train', 'fit', 'epochs', 'gradient'] },
  { id: 'ml-inference', name: 'Model Inference', category: 'ml', kind: 'component', icon: 'Sparkles', color: '#c084fc', description: 'Model scoring / prediction', tags: ['predict', 'scoring', 'serving'] },
  { id: 'ml-serving', name: 'Model Serving', category: 'ml', kind: 'component', icon: 'Server', color: '#9333ea', description: 'Triton / TorchServe / vLLM', tags: ['triton', 'vllm', 'kserve', 'endpoint'] },
  { id: 'ml-feature-store', name: 'Feature Store', category: 'ml', kind: 'component', icon: 'Layers', color: '#a855f7', description: 'Online & offline ML features', tags: ['feast', 'tecton', 'features'] },
  { id: 'ml-registry', name: 'Model Registry', category: 'ml', kind: 'component', icon: 'Boxes', color: '#8b5cf6', description: 'Versioned model artifacts', tags: ['versioning', 'mlops', 'artifacts'] },
  { id: 'ml-feature-eng', name: 'Feature Engineering', category: 'ml', kind: 'component', icon: 'Sliders', color: '#c084fc', description: 'Transforms & feature extraction', tags: ['transforms', 'pipeline', 'prep'] },
  { id: 'ml-batch-pred', name: 'Batch Prediction', category: 'ml', kind: 'component', icon: 'Clock', color: '#9333ea', description: 'Scheduled offline scoring', tags: ['offline', 'batch', 'cron'] },
  { id: 'ml-realtime-pred', name: 'Real-time Prediction', category: 'ml', kind: 'component', icon: 'Zap', color: '#d946ef', description: 'Low-latency online inference', tags: ['online', 'latency', 'realtime'] },
  { id: 'ml-preprocess', name: 'Data Preprocessing', category: 'ml', kind: 'component', icon: 'Filter', color: '#a855f7', description: 'Cleaning & normalization', tags: ['clean', 'normalize', 'transform'] },
  { id: 'ml-etl', name: 'ETL Pipeline', category: 'ml', kind: 'component', icon: 'Workflow', color: '#8b5cf6', description: 'Extract, transform & load', tags: ['dbt', 'airflow', 'spark', 'elt'] },
  { id: 'ml-exp-track', name: 'Experiment Tracking', category: 'ml', kind: 'component', icon: 'LineChart', color: '#c084fc', description: 'Runs, params & metrics log', tags: ['wandb', 'tracking', 'metrics'] },
  { id: 'ml-mlflow', name: 'MLflow', category: 'ml', kind: 'component', icon: 'svg:mlflow', color: '#38bdf8', description: 'ML lifecycle & registry', tags: ['mlflow', 'tracking', 'registry'] },
  { id: 'ml-gpu', name: 'GPU Cluster', category: 'ml', kind: 'component', icon: 'Cpu', color: '#22c55e', description: 'Accelerated compute node', tags: ['nvidia', 'cuda', 'a100', 'h100', 'tpu'] },
  { id: 'ml-monitoring', name: 'Model Monitoring', category: 'ml', kind: 'component', icon: 'Gauge', color: '#f59e0b', description: 'Drift & accuracy monitoring', tags: ['drift', 'evidently', 'quality'] },

  // ================= GENERATIVE AI & RAG =================
  { id: 'ai-llm', name: 'LLM', category: 'genai', kind: 'component', icon: 'svg:llm', color: '#ec4899', description: 'Large Language Model', tags: ['gpt', 'gemini', 'claude', 'llama', 'genai'] },
  { id: 'ai-agent', name: 'AI Agent', category: 'genai', kind: 'component', icon: 'Bot', color: '#ec4899', description: 'Autonomous reasoning agent', tags: ['agent', 'react', 'assistant'] },
  { id: 'ai-orchestrator', name: 'Agent Orchestrator', category: 'genai', kind: 'component', icon: 'Waypoints', color: '#f472b6', description: 'Multi-agent coordinator', tags: ['langgraph', 'crewai', 'workflow'] },
  { id: 'ai-embedding', name: 'Embedding Model', category: 'genai', kind: 'component', icon: 'Binary', color: '#a855f7', description: 'Text/image to dense vectors', tags: ['embeddings', 'vectors', 'encoder'] },
  { id: 'ai-vector-db', name: 'Vector Database', category: 'genai', kind: 'component', icon: 'svg:vector-db', color: '#a855f7', description: 'Semantic similarity store', tags: ['rag', 'pinecone', 'qdrant', 'chroma'] },
  { id: 'ai-retriever', name: 'Retriever', category: 'genai', kind: 'component', icon: 'ScanSearch', color: '#ec4899', description: 'Dense/hybrid context lookup', tags: ['rag', 'bm25', 'search'] },
  { id: 'ai-reranker', name: 'Reranker', category: 'genai', kind: 'component', icon: 'Shuffle', color: '#f472b6', description: 'Cross-encoder relevance sort', tags: ['rag', 'cohere', 'bge'] },
  { id: 'ai-doc-loader', name: 'Document Loader', category: 'genai', kind: 'component', icon: 'FileText', color: '#fb7185', description: 'PDF / web / docs ingestion', tags: ['ingest', 'pdf', 'parser'] },
  { id: 'ai-chunker', name: 'Text Chunker', category: 'genai', kind: 'component', icon: 'Scissors', color: '#f472b6', description: 'Splits docs into chunks', tags: ['splitter', 'tokens', 'rag'] },
  { id: 'ai-prompt', name: 'Prompt Template', category: 'genai', kind: 'component', icon: 'FileCode2', color: '#ec4899', description: 'System & few-shot prompts', tags: ['prompt', 'template', 'context'] },
  { id: 'ai-guardrails', name: 'Guardrails', category: 'genai', kind: 'component', icon: 'ShieldCheck', color: '#f43f5e', description: 'Safety, PII & schema checks', tags: ['safety', 'moderation', 'policy'] },
  { id: 'ai-memory', name: 'Memory', category: 'genai', kind: 'component', icon: 'BookOpen', color: '#c084fc', description: 'Short & long-term state', tags: ['context', 'history', 'state'] },
  { id: 'ai-tool', name: 'Tool Calling', category: 'genai', kind: 'component', icon: 'Wrench', color: '#f59e0b', description: 'MCP / external function calls', tags: ['mcp', 'tools', 'plugins', 'functions'] },
  { id: 'ai-rag-pipeline', name: 'RAG Pipeline', category: 'genai', kind: 'component', icon: 'Workflow', color: '#ec4899', description: 'Retrieval-augmented flow', tags: ['rag', 'retrieval', 'generation'] },
  { id: 'ai-llm-gateway', name: 'LLM Gateway', category: 'genai', kind: 'component', icon: 'Route', color: '#d946ef', description: 'Model routing, cache & quotas', tags: ['litellm', 'proxy', 'rate limit'] },
  { id: 'ai-eval', name: 'Evaluation Service', category: 'genai', kind: 'component', icon: 'ClipboardCheck', color: '#14b8a6', description: 'LLM-as-judge & eval suites', tags: ['evals', 'benchmark', 'quality'] },

  // ================= OBSERVABILITY =================
  { id: 'obs-grafana', name: 'Grafana', category: 'observability', kind: 'component', icon: 'svg:grafana', color: '#f97316', description: 'Dashboards & visualization', tags: ['dashboards', 'panels', 'viz'] },
  { id: 'obs-prometheus', name: 'Prometheus', category: 'observability', kind: 'component', icon: 'svg:prometheus', color: '#ef4444', description: 'Time-series metrics scraper', tags: ['metrics', 'tsdb', 'promql'] },
  { id: 'obs-logging', name: 'Logging', category: 'observability', kind: 'component', icon: 'ScrollText', color: '#14b8a6', description: 'Centralized log aggregation', tags: ['loki', 'elk', 'fluentd', 'logs'] },
  { id: 'obs-metrics', name: 'Metrics', category: 'observability', kind: 'component', icon: 'BarChart3', color: '#06b6d4', description: 'Counters, gauges & histograms', tags: ['otel', 'statsd', 'telemetry'] },
  { id: 'obs-alerting', name: 'Alerting', category: 'observability', kind: 'component', icon: 'Bell', color: '#f43f5e', description: 'PagerDuty / Alertmanager', tags: ['pagerduty', 'opsgenie', 'alerts'] },
  { id: 'obs-tracing', name: 'Distributed Tracing', category: 'observability', kind: 'component', icon: 'Activity', color: '#38bdf8', description: 'OpenTelemetry / Jaeger / Tempo', tags: ['otel', 'jaeger', 'spans', 'traces'] },
  { id: 'obs-dashboard', name: 'Monitoring Dashboard', category: 'observability', kind: 'component', icon: 'LayoutDashboard', color: '#14b8a6', description: 'SLO & health overview', tags: ['datadog', 'slo', 'sli', 'health'] },

  // ================= APPS, SOCIAL & E-COMMERCE =================
  { id: 'app-cart', name: 'E-commerce Cart', category: 'apps', kind: 'component', icon: 'svg:cart', color: '#10b981', description: 'Shopping cart service', tags: ['ecommerce', 'shop', 'cart', 'basket', 'store'] },
  { id: 'app-bag', name: 'Shopping Bag', category: 'apps', kind: 'component', icon: 'svg:shopping-bag', color: '#22c55e', description: 'Orders & items service', tags: ['ecommerce', 'order', 'bag', 'purchase', 'retail'] },
  { id: 'app-storefront', name: 'Storefront', category: 'apps', kind: 'component', icon: 'svg:storefront', color: '#f59e0b', description: 'Online marketplace / shop', tags: ['ecommerce', 'store', 'marketplace', 'shopify', 'amazon'] },
  { id: 'app-checkout', name: 'Checkout / Card', category: 'apps', kind: 'component', icon: 'svg:credit-card', color: '#10b981', description: 'Card & payment checkout', tags: ['ecommerce', 'checkout', 'payment', 'card', 'stripe'] },
  { id: 'app-message', name: 'Message / Chat', category: 'apps', kind: 'component', icon: 'svg:chat-message', color: '#38bdf8', description: 'Direct chat / messaging', tags: ['message', 'chat', 'dm', 'sms', 'bubble', 'conversation'] },
  { id: 'app-outlook', name: 'Outlook', category: 'apps', kind: 'component', icon: 'svg:outlook', color: '#0ea5e9', description: 'Microsoft email & mail client', tags: ['outlook', 'microsoft', 'email', 'mail', 'office365', 'exchange'] },
  { id: 'app-teams', name: 'Microsoft Teams', category: 'apps', kind: 'component', icon: 'svg:teams', color: '#6366f1', description: 'Team chat & meetings app', tags: ['teams', 'microsoft', 'msteams', 'chat', 'meeting', 'collaboration'] },
  { id: 'app-calendar', name: 'Calendar App', category: 'apps', kind: 'component', icon: 'svg:calendar-app', color: '#3b82f6', description: 'Events, invites & scheduling', tags: ['calendar', 'outlook', 'google calendar', 'schedule', 'meetings'] },
  { id: 'app-video-call', name: 'Video Meeting', category: 'apps', kind: 'component', icon: 'svg:video-call', color: '#06b6d4', description: 'Zoom / Meet / Teams calls', tags: ['video', 'zoom', 'meet', 'call', 'conference', 'webrtc'] },
  { id: 'app-slack', name: 'Slack', category: 'apps', kind: 'component', icon: 'svg:slack', color: '#e879f9', description: 'Workspace chat & webhooks', tags: ['slack', 'chat', 'bot', 'social', 'collaboration'] },
  { id: 'app-whatsapp', name: 'WhatsApp', category: 'apps', kind: 'component', icon: 'svg:whatsapp', color: '#22c55e', description: 'WhatsApp Business / chat', tags: ['whatsapp', 'meta', 'social', 'chat', 'message'] },
  { id: 'app-youtube', name: 'YouTube', category: 'apps', kind: 'component', icon: 'svg:youtube', color: '#ef4444', description: 'Video streaming platform', tags: ['youtube', 'social', 'video', 'media', 'streaming'] },
  { id: 'app-instagram', name: 'Instagram', category: 'apps', kind: 'component', icon: 'svg:instagram', color: '#ec4899', description: 'Photo & reels social app', tags: ['instagram', 'meta', 'social', 'photo', 'reels'] },
  { id: 'app-linkedin', name: 'LinkedIn', category: 'apps', kind: 'component', icon: 'svg:linkedin', color: '#3b82f6', description: 'Professional social network', tags: ['linkedin', 'social', 'network', 'profile', 'jobs'] },
  { id: 'app-x', name: 'X / Twitter', category: 'apps', kind: 'component', icon: 'svg:x-social', color: '#94a3b8', description: 'Microblog & social feed', tags: ['x', 'twitter', 'social', 'feed', 'posts'] },
  { id: 'app-facebook', name: 'Facebook', category: 'apps', kind: 'component', icon: 'svg:facebook', color: '#2563eb', description: 'Social network & graph', tags: ['facebook', 'meta', 'social', 'feed', 'network'] },
  { id: 'app-discord', name: 'Discord', category: 'apps', kind: 'component', icon: 'svg:discord', color: '#818cf8', description: 'Community chat & bots', tags: ['discord', 'social', 'chat', 'community', 'voice'] },

  // ================= ARCHITECTURE BOUNDARIES =================
  { id: 'bnd-aws-vpc', name: 'AWS VPC', category: 'boundaries', kind: 'boundary', icon: 'svg:aws', color: '#f97316', defaultWidth: 480, defaultHeight: 300, borderStyle: 'dashed', isBoundary: true, description: 'Virtual Private Cloud boundary', tags: ['vpc', 'aws', 'network', 'container'] },
  { id: 'bnd-azure-rg', name: 'Azure Resource Group', category: 'boundaries', kind: 'boundary', icon: 'svg:azure', color: '#3b82f6', defaultWidth: 460, defaultHeight: 280, borderStyle: 'dashed', isBoundary: true, description: 'Logical Azure resource scope', tags: ['azure', 'resource group', 'container'] },
  { id: 'bnd-public-subnet', name: 'Public Subnet', category: 'boundaries', kind: 'boundary', icon: 'Globe', color: '#10b981', defaultWidth: 360, defaultHeight: 220, borderStyle: 'dashed', isBoundary: true, description: 'Internet-routable subnet', tags: ['subnet', 'public', 'dmz', 'network'] },
  { id: 'bnd-private-subnet', name: 'Private Subnet', category: 'boundaries', kind: 'boundary', icon: 'Lock', color: '#0ea5e9', defaultWidth: 360, defaultHeight: 220, borderStyle: 'dashed', isBoundary: true, description: 'Internal isolated subnet', tags: ['subnet', 'private', 'internal'] },
  { id: 'bnd-k8s-cluster', name: 'Kubernetes Cluster', category: 'boundaries', kind: 'boundary', icon: 'svg:kubernetes', color: '#6366f1', defaultWidth: 460, defaultHeight: 300, borderStyle: 'dashed', isBoundary: true, description: 'K8s namespace / cluster boundary', tags: ['k8s', 'kubernetes', 'cluster', 'namespace'] },
  { id: 'bnd-cloud-region', name: 'Cloud Region', category: 'boundaries', kind: 'boundary', icon: 'Cloud', color: '#06b6d4', defaultWidth: 560, defaultHeight: 340, borderStyle: 'dashed', isBoundary: true, description: 'Geographic availability region', tags: ['region', 'az', 'multi-region'] },
  { id: 'bnd-datacenter', name: 'Data Center', category: 'boundaries', kind: 'boundary', icon: 'Server', color: '#64748b', defaultWidth: 440, defaultHeight: 280, borderStyle: 'solid', isBoundary: true, description: 'On-premises facility', tags: ['on-prem', 'dc', 'rack'] },
  { id: 'bnd-microservice', name: 'Microservice Boundary', category: 'boundaries', kind: 'boundary', icon: 'Boxes', color: '#818cf8', defaultWidth: 380, defaultHeight: 240, borderStyle: 'dashed', isBoundary: true, description: 'Bounded service context', tags: ['ddd', 'context', 'group'] },
  { id: 'bnd-ml-pipeline', name: 'ML Pipeline', category: 'boundaries', kind: 'boundary', icon: 'Workflow', color: '#a855f7', defaultWidth: 500, defaultHeight: 240, borderStyle: 'dashed', isBoundary: true, description: 'End-to-end ML workflow', tags: ['ml', 'pipeline', 'mlops'] },
  { id: 'bnd-training-env', name: 'Training Environment', category: 'boundaries', kind: 'boundary', icon: 'BrainCircuit', color: '#9333ea', defaultWidth: 400, defaultHeight: 260, borderStyle: 'dashed', isBoundary: true, description: 'Model training zone', tags: ['ml', 'training', 'gpu'] },
  { id: 'bnd-inference-env', name: 'Inference Environment', category: 'boundaries', kind: 'boundary', icon: 'Sparkles', color: '#ec4899', defaultWidth: 400, defaultHeight: 260, borderStyle: 'dashed', isBoundary: true, description: 'Online serving zone', tags: ['ml', 'inference', 'serving', 'prod'] },

  // ================= GENERIC SHAPES =================
  { id: 'shape-rect', name: 'Rectangle', category: 'shapes', kind: 'shape', shape: 'rectangle', icon: 'Square', color: '#94a3b8', defaultWidth: 150, defaultHeight: 80, tags: ['box', 'shape'] },
  { id: 'shape-square', name: 'Square', category: 'shapes', kind: 'shape', shape: 'square', icon: 'Square', color: '#94a3b8', defaultWidth: 110, defaultHeight: 110, tags: ['box', 'quad', 'shape'] },
  { id: 'shape-circle', name: 'Circle', category: 'shapes', kind: 'shape', shape: 'circle', icon: 'Circle', color: '#94a3b8', defaultWidth: 110, defaultHeight: 110, tags: ['round', 'shape'] },
  { id: 'shape-ellipse', name: 'Ellipse', category: 'shapes', kind: 'shape', shape: 'ellipse', icon: 'Circle', color: '#94a3b8', defaultWidth: 156, defaultHeight: 92, tags: ['oval', 'ellipse', 'shape'] },
  { id: 'shape-diamond', name: 'Diamond', category: 'shapes', kind: 'shape', shape: 'diamond', icon: 'Diamond', color: '#f59e0b', defaultWidth: 120, defaultHeight: 110, tags: ['decision', 'branch', 'flowchart'] },
  { id: 'shape-cylinder', name: 'Cylinder', category: 'shapes', kind: 'shape', shape: 'cylinder', icon: 'Database', color: '#10b981', defaultWidth: 120, defaultHeight: 100, tags: ['db', 'storage', 'shape'] },
  { id: 'shape-cloud', name: 'Cloud', category: 'shapes', kind: 'shape', shape: 'cloud', icon: 'Cloud', color: '#38bdf8', defaultWidth: 150, defaultHeight: 100, tags: ['internet', 'network', 'shape'] },
  { id: 'shape-arrow', name: 'Arrow', category: 'shapes', kind: 'shape', shape: 'arrow', icon: 'ArrowRight', color: '#60a5fa', defaultWidth: 140, defaultHeight: 56, tags: ['direction', 'block arrow'] },
  { id: 'shape-user', name: 'User Icon', category: 'shapes', kind: 'shape', shape: 'user', icon: 'User', color: '#38bdf8', defaultWidth: 88, defaultHeight: 108, tags: ['user', 'actor', 'person', 'icon', 'shape'] },
  { id: 'shape-mobile', name: 'Mobile Icon', category: 'shapes', kind: 'shape', shape: 'mobile', icon: 'Smartphone', color: '#38bdf8', defaultWidth: 80, defaultHeight: 112, tags: ['mobile', 'phone', 'ios', 'android', 'icon', 'shape'] },
  { id: 'shape-browser', name: 'Web Browser', category: 'shapes', kind: 'shape', shape: 'browser', icon: 'Globe', color: '#38bdf8', defaultWidth: 124, defaultHeight: 102, tags: ['web', 'browser', 'client', 'chrome', 'window', 'icon', 'shape'] },
  { id: 'shape-cart', name: 'Cart Icon', category: 'shapes', kind: 'shape', shape: 'cart', icon: 'svg:cart', color: '#10b981', defaultWidth: 96, defaultHeight: 98, tags: ['cart', 'ecommerce', 'shop', 'icon', 'shape'] },
  { id: 'shape-message', name: 'Message Icon', category: 'shapes', kind: 'shape', shape: 'message', icon: 'svg:chat-message', color: '#38bdf8', defaultWidth: 104, defaultHeight: 96, tags: ['message', 'chat', 'sms', 'bubble', 'icon', 'shape'] },
  { id: 'shape-container', name: 'Container', category: 'shapes', kind: 'boundary', icon: 'Box', color: '#64748b', defaultWidth: 320, defaultHeight: 210, borderStyle: 'solid', isBoundary: true, description: 'Generic box container', tags: ['frame', 'section'] },
  { id: 'shape-group', name: 'Group', category: 'shapes', kind: 'boundary', icon: 'Boxes', color: '#6366f1', defaultWidth: 320, defaultHeight: 210, borderStyle: 'dashed', isBoundary: true, description: 'Logical group box', tags: ['group', 'wrapper'] },
  { id: 'shape-boundary', name: 'Boundary', category: 'shapes', kind: 'boundary', icon: 'Layers', color: '#475569', defaultWidth: 340, defaultHeight: 220, borderStyle: 'dotted', isBoundary: true, description: 'System boundary', tags: ['trust', 'zone', 'border'] },
  { id: 'shape-text', name: 'Text', category: 'shapes', kind: 'text', icon: 'Type', color: '#e2e8f0', defaultWidth: 170, defaultHeight: 40, borderStyle: 'none', tags: ['label', 'title', 'annotation'] },
  { id: 'shape-sticky', name: 'Sticky Note', category: 'shapes', kind: 'sticky', icon: 'StickyNote', color: '#eab308', defaultWidth: 190, defaultHeight: 120, borderStyle: 'solid', tags: ['note', 'comment', 'todo'] },
];

const extraRegisteredSymbols: SymbolDefinition[] = [];

/**
 * Public extensibility API so developers can register additional architecture
 * symbols cleanly without modifying the core library file.
 */
export function registerSymbol(symbol: SymbolDefinition): void {
  const idx = extraRegisteredSymbols.findIndex((s) => s.id === symbol.id);
  if (idx >= 0) {
    extraRegisteredSymbols[idx] = symbol;
  } else {
    extraRegisteredSymbols.push(symbol);
  }
}

export function getAllSymbols(customSymbols: SymbolDefinition[] = []): SymbolDefinition[] {
  return [...BUILTIN_SYMBOLS, ...extraRegisteredSymbols, ...customSymbols];
}

export function findSymbolById(
  symbolId: string,
  customSymbols: SymbolDefinition[] = []
): SymbolDefinition | undefined {
  return getAllSymbols(customSymbols).find((s) => s.id === symbolId);
}

export function searchSymbols(
  query: string,
  customSymbols: SymbolDefinition[] = []
): SymbolDefinition[] {
  const all = getAllSymbols(customSymbols);
  const q = query.trim().toLowerCase();
  if (!q) return all;

  const tokens = q.split(/\s+/);
  return all.filter((s) => {
    const haystack = [
      s.name,
      s.description ?? '',
      s.category,
      ...(s.tags ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return tokens.every((t) => haystack.includes(t));
  });
}
