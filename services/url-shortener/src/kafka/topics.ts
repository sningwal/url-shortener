export const KafkaTopics = {
    URL_CLICKS: "url-clicks"
} as const;

export type KafkaTopic = (typeof KafkaTopics)[keyof typeof KafkaTopics];

