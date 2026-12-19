export type LabMessage = { id: string; sender: string; text: string; timestamp: string };
export function appendMessage(messages: LabMessage[], item: LabMessage, max = 50): LabMessage[] {
  if (max < 1 || !Number.isInteger(max)) throw new RangeError('Invalid message limit');
  if (messages.some(message => message.id === item.id)) return messages;
  return [...messages, item].slice(-max);
}
