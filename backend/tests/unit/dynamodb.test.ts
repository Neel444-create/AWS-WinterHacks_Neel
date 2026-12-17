// Unit tests for WinterWarden backend functions
import { createItem, getItem } from '../utils/dynamodb';

// Mock document client
jest.mock('@aws-sdk/client-dynamodb', () => ({
  DynamoDBClient: jest.fn().mockImplementation(() => ({})),
}));
jest.mock('@aws-sdk/lib-dynamodb', () => ({
  DynamoDBDocumentClient: { from: jest.fn().mockReturnValue({ send: jest.fn() }) },
  PutCommand: jest.fn(),
  GetCommand: jest.fn(),
}));

describe('DynamoDB Utils', () => {
  it('createItem should call docClient.send with PutCommand', async () => {
    const { PutCommand } = require('@aws-sdk/lib-dynamodb');
    const { docClient } = require('../utils/dynamodb');

    PutCommand.mockReturnValue({});
    docClient.send.mockResolvedValue({});

    await createItem('test-table', { key: 'value' });

    expect(PutCommand).toHaveBeenCalled();
    expect(docClient.send).toHaveBeenCalled();
  });
});