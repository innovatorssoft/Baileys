const {
    generateWAMessageContent,
    generateWAMessage,
    shouldIncludeBizBinaryNode,
    patchMessageForMdIfRequired,
    normalizeNativeFlowButton,
    normalizeNativeFlowMessage
} = require('../lib/Utils/messages')
const {
    generateCopyCodeButton,
    generateCombinedButtons,
    generateNativeFlowMessage,
    generateUrlButtonMessage,
    generateQuickReplyButtons
} = require('../lib/Utils/interactive-message')
const { getBizBinaryNode } = require('../lib/WABinary/generic-utils')
const { proto } = require('../WAProto')

const testLogger = {
    trace: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    child: jest.fn(() => testLogger)
}

describe('cta_copy Native Flow Button', () => {
    describe('interactiveButtons (raw native-flow format)', () => {
        test('populates missing id, sets messageVersion=1, and preserves display_text and copy_code', async () => {
            const result = await generateWAMessageContent({
                text: 'Use this promo code at checkout:',
                title: 'Special Offer',
                footer: 'Valid today only',
                interactiveButtons: [
                    {
                        name: 'cta_copy',
                        buttonParamsJson: JSON.stringify({
                            display_text: 'Copy Promo Code',
                            copy_code: 'SAVE50NOW'
                        })
                    }
                ]
            }, { logger: testLogger })

            expect(result.interactiveMessage).toBeDefined()
            const nf = result.interactiveMessage.nativeFlowMessage
            expect(nf).toBeDefined()
            expect(nf.messageVersion).toBe(1)
            expect(nf.messageParamsJson).toBe('{}')
            expect(nf.buttons).toHaveLength(1)
            expect(nf.buttons[0].name).toBe('cta_copy')

            const params = JSON.parse(nf.buttons[0].buttonParamsJson)
            expect(params).toEqual({
                display_text: 'Copy Promo Code',
                id: 'cta_copy_0',
                copy_code: 'SAVE50NOW'
            })
        })

        test('preserves explicit id when provided', async () => {
            const result = await generateWAMessageContent({
                text: 'Your OTP code:',
                interactiveButtons: [
                    {
                        name: 'cta_copy',
                        buttonParamsJson: JSON.stringify({
                            display_text: 'Copy OTP',
                            id: 'otp_copy_btn_1',
                            copy_code: '987654'
                        })
                    }
                ]
            }, { logger: testLogger })

            const params = JSON.parse(result.interactiveMessage.nativeFlowMessage.buttons[0].buttonParamsJson)
            expect(params.id).toBe('otp_copy_btn_1')
            expect(params.copy_code).toBe('987654')
            expect(params.display_text).toBe('Copy OTP')
        })

        test('coerces numeric copy_code to string and accepts object buttonParamsJson', async () => {
            const result = await generateWAMessageContent({
                text: 'Verification code',
                interactiveButtons: [
                    {
                        name: 'cta_copy',
                        buttonParamsJson: {
                            display_text: 'Copy Code',
                            copy_code: 482910
                        }
                    }
                ]
            }, { logger: testLogger })

            const rawJson = result.interactiveMessage.nativeFlowMessage.buttons[0].buttonParamsJson
            expect(typeof rawJson).toBe('string')
            const params = JSON.parse(rawJson)
            expect(params.copy_code).toBe('482910')
            expect(typeof params.copy_code).toBe('string')
            expect(params.id).toBe('cta_copy_0')
        })

        test('preserves special characters, quotes, unicode, and multiline copy_code', async () => {
            const complexCode = 'LINE1: "A/B\\C"\nLINE2: key=val&foo=bar 🚀\nLINE3: \'single\''
            const result = await generateWAMessageContent({
                text: 'Copy your credentials:',
                interactiveButtons: [
                    {
                        name: 'cta_copy',
                        buttonParamsJson: JSON.stringify({
                            display_text: '📋 Copy Details',
                            copy_code: complexCode
                        })
                    }
                ]
            }, { logger: testLogger })

            const params = JSON.parse(result.interactiveMessage.nativeFlowMessage.buttons[0].buttonParamsJson)
            expect(params.copy_code).toBe(complexCode)
            expect(params.display_text).toBe('📋 Copy Details')
        })

        test('rejects cta_copy with missing or empty copy_code', async () => {
            await expect(generateWAMessageContent({
                text: 'Invalid copy button',
                interactiveButtons: [
                    {
                        name: 'cta_copy',
                        buttonParamsJson: JSON.stringify({
                            display_text: 'Copy',
                            copy_code: ''
                        })
                    }
                ]
            }, { logger: testLogger })).rejects.toThrow('cta_copy button requires a non-empty copy_code parameter')
        })

        test('rejects cta_copy with malformed buttonParamsJson', async () => {
            await expect(generateWAMessageContent({
                text: 'Malformed JSON',
                interactiveButtons: [
                    {
                        name: 'cta_copy',
                        buttonParamsJson: '{not-valid-json'
                    }
                ]
            }, { logger: testLogger })).rejects.toThrow('Invalid JSON in cta_copy buttonParamsJson')
        })
    })

    describe('nativeFlow shorthand format', () => {
        test('converts shorthand { text, copy } into valid cta_copy with id', async () => {
            const result = await generateWAMessageContent({
                text: 'Tap below to copy',
                nativeFlow: [
                    {
                        text: 'Copy Coupon',
                        copy: 'PROMO2026'
                    }
                ]
            }, { logger: testLogger })

            const nf = result.interactiveMessage.nativeFlowMessage
            expect(nf.messageVersion).toBe(1)
            expect(nf.buttons[0].name).toBe('cta_copy')

            const params = JSON.parse(nf.buttons[0].buttonParamsJson)
            expect(params).toEqual({
                display_text: 'Copy Coupon',
                id: 'cta_copy_0',
                copy_code: 'PROMO2026'
            })
        })

        test('does not misclassify shorthand { text, copy, id } as quick_reply', async () => {
            const result = await generateWAMessageContent({
                text: 'Tap below to copy',
                nativeFlow: [
                    {
                        text: 'Copy Token',
                        copy: 'TOK-999',
                        id: 'copy_token_1'
                    }
                ]
            }, { logger: testLogger })

            const btn = result.interactiveMessage.nativeFlowMessage.buttons[0]
            expect(btn.name).toBe('cta_copy')

            const params = JSON.parse(btn.buttonParamsJson)
            expect(params).toEqual({
                display_text: 'Copy Token',
                id: 'copy_token_1',
                copy_code: 'TOK-999'
            })
        })

        test('supports mixed raw and shorthand buttons in the same array', async () => {
            const result = await generateWAMessageContent({
                text: 'Mixed buttons',
                interactiveButtons: [
                    {
                        name: 'quick_reply',
                        buttonParamsJson: JSON.stringify({ display_text: 'Yes', id: 'yes_1' })
                    },
                    {
                        text: 'Copy Code',
                        copy: 'MIXED_123'
                    }
                ]
            }, { logger: testLogger })

            const buttons = result.interactiveMessage.nativeFlowMessage.buttons
            expect(buttons).toHaveLength(2)
            expect(buttons[0].name).toBe('quick_reply')
            expect(buttons[1].name).toBe('cta_copy')

            const copyParams = JSON.parse(buttons[1].buttonParamsJson)
            expect(copyParams).toEqual({
                display_text: 'Copy Code',
                id: 'cta_copy_1',
                copy_code: 'MIXED_123'
            })
        })

        test('supports { buttons: [...] } object shape for nativeFlow', async () => {
            const result = await generateWAMessageContent({
                text: 'Object shape',
                nativeFlow: {
                    buttons: [
                        { text: 'Copy', copy: 'OBJ_CODE' }
                    ]
                }
            }, { logger: testLogger })

            const buttons = result.interactiveMessage.nativeFlowMessage.buttons
            expect(buttons).toHaveLength(1)
            expect(buttons[0].name).toBe('cta_copy')
            expect(JSON.parse(buttons[0].buttonParamsJson).copy_code).toBe('OBJ_CODE')
        })
    })

    describe('interactive-message.js helpers', () => {
        test('generateCopyCodeButton produces valid WAProto-compatible cta_copy payload', () => {
            const msg = generateCopyCodeButton('Your code is ready', 'ABC-123', 'Copy Now', {
                title: 'Code',
                footer: 'Expires in 5m',
                id: 'custom_id_1'
            })

            expect(msg.interactiveMessage).toBeDefined()
            expect(msg.interactiveMessage.header).toEqual({
                title: 'Code',
                subtitle: undefined,
                hasMediaAttachment: false
            })
            expect(msg.interactiveMessage.body).toEqual({ text: 'Your code is ready' })
            expect(msg.interactiveMessage.footer).toEqual({ text: 'Expires in 5m' })

            const nf = msg.interactiveMessage.nativeFlowMessage
            expect(nf.messageParamsJson).toBe('{}')
            expect(nf.messageVersion).toBe(1)
            expect(nf.buttons).toHaveLength(1)
            expect(nf.buttons[0].name).toBe('cta_copy')
            expect(JSON.parse(nf.buttons[0].buttonParamsJson)).toEqual({
                display_text: 'Copy Now',
                id: 'custom_id_1',
                copy_code: 'ABC-123'
            })
        })

        test('generateCombinedButtons generates valid cta_copy alongside url, reply, and call', () => {
            const msg = generateCombinedButtons('Choose an action', [
                { type: 'url', displayText: 'Visit', url: 'https://example.com' },
                { type: 'reply', displayText: 'Confirm', id: 'confirm_1' },
                { type: 'copy', displayText: 'Copy Code', copyCode: 'COMB_42' },
                { type: 'call', displayText: 'Support', phoneNumber: '+1234567890' }
            ], { title: 'Actions', footer: 'Footer' })

            const nf = msg.interactiveMessage.nativeFlowMessage
            expect(nf.messageVersion).toBe(1)
            expect(nf.messageParamsJson).toBe('{}')
            expect(nf.buttons).toHaveLength(4)

            expect(nf.buttons[0].name).toBe('cta_url')
            expect(nf.buttons[1].name).toBe('quick_reply')
            expect(nf.buttons[2].name).toBe('cta_copy')
            expect(nf.buttons[3].name).toBe('cta_call')

            expect(JSON.parse(nf.buttons[2].buttonParamsJson)).toEqual({
                display_text: 'Copy Code',
                id: 'cta_copy_2',
                copy_code: 'COMB_42'
            })
        })

        test('generateCopyCodeButton works seamlessly when passed to generateWAMessage', async () => {
            const content = generateCopyCodeButton('Verification code', '991122', 'Copy OTP')
            const fullMsg = await generateWAMessage('1234567890@s.whatsapp.net', content, {
                userJid: '9999999999@s.whatsapp.net',
                logger: testLogger
            })

            const encoded = proto.Message.encode(fullMsg.message).finish()
            const decoded = proto.Message.decode(encoded)

            expect(decoded.interactiveMessage).toBeDefined()
            const nf = decoded.interactiveMessage.nativeFlowMessage
            expect(nf.messageVersion).toBe(1)
            expect(nf.messageParamsJson).toBe('{}')
            expect(nf.buttons).toHaveLength(1)
            expect(nf.buttons[0].name).toBe('cta_copy')
            expect(JSON.parse(nf.buttons[0].buttonParamsJson)).toEqual({
                display_text: 'Copy OTP',
                id: 'cta_copy_0',
                copy_code: '991122'
            })
        })
    })

    describe('direct interactiveMessage & WAProto serialization', () => {
        test('normalizes cta_copy inside direct interactiveMessage and round-trips through WAProto', async () => {
            const msg = await generateWAMessageContent({
                interactiveMessage: {
                    body: { text: 'Direct interactive copy' },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: 'cta_copy',
                                buttonParamsJson: JSON.stringify({
                                    display_text: 'Copy Direct',
                                    copy_code: 'DIRECT_99'
                                })
                            }
                        ]
                    }
                }
            }, { logger: testLogger })

            const encoded = proto.Message.encode(msg).finish()
            const decoded = proto.Message.decode(encoded)
            const nf = decoded.interactiveMessage.nativeFlowMessage

            expect(nf.messageVersion).toBe(1)
            expect(nf.messageParamsJson).toBe('{}')
            expect(JSON.parse(nf.buttons[0].buttonParamsJson)).toEqual({
                display_text: 'Copy Direct',
                id: 'cta_copy_0',
                copy_code: 'DIRECT_99'
            })
        })
    })

    describe('Biz Binary Node and MD Patch', () => {
        test('attaches mixed native_flow v9 biz node for cta_copy interactive messages', async () => {
            const msg = await generateWAMessageContent({
                text: 'Copy me',
                interactiveButtons: [
                    {
                        name: 'cta_copy',
                        buttonParamsJson: JSON.stringify({
                            display_text: 'Copy',
                            copy_code: 'BIZ_TEST'
                        })
                    }
                ]
            }, { logger: testLogger })

            expect(shouldIncludeBizBinaryNode(msg)).toBe(true)

            const bizNode = getBizBinaryNode(msg)
            expect(bizNode.tag).toBe('biz')
            const interactiveNode = bizNode.content.find(c => c.tag === 'interactive')
            expect(interactiveNode).toEqual({
                tag: 'interactive',
                attrs: { type: 'native_flow', v: '1' },
                content: [
                    {
                        tag: 'native_flow',
                        attrs: { v: '9', name: 'mixed' }
                    }
                ]
            })
        })

        test('patchMessageForMdIfRequired recognizes nativeFlowMessage', () => {
            const msg = {
                interactiveMessage: {
                    nativeFlowMessage: {
                        buttons: [{ name: 'cta_copy', buttonParamsJson: '{}' }]
                    }
                }
            }
            const patched = patchMessageForMdIfRequired(msg)
            expect(patched.viewOnceMessageV2Extension).toBeDefined()
            expect(patched.viewOnceMessageV2Extension.message.interactiveMessage).toBeDefined()
        })
    })

    describe('Regression: other native-flow buttons remain intact', () => {
        test('cta_url, quick_reply, cta_call, and single_select still serialize properly', async () => {
            const result = await generateWAMessageContent({
                text: 'All other buttons',
                nativeFlow: [
                    { text: 'Reply', id: 'reply_1' },
                    { text: 'Open Link', url: 'https://example.com' },
                    { text: 'Call Us', call: '+1234567890' },
                    {
                        text: 'Pick One',
                        sections: [
                            { title: 'Group 1', rows: [{ title: 'Row 1', id: 'row_1' }] }
                        ]
                    }
                ]
            }, { logger: testLogger })

            const buttons = result.interactiveMessage.nativeFlowMessage.buttons
            expect(buttons.map(b => b.name)).toEqual([
                'quick_reply',
                'cta_url',
                'cta_call',
                'single_select'
            ])

            expect(JSON.parse(buttons[0].buttonParamsJson)).toMatchObject({ display_text: 'Reply', id: 'reply_1' })
            expect(JSON.parse(buttons[1].buttonParamsJson)).toMatchObject({ display_text: 'Open Link', url: 'https://example.com' })
            expect(JSON.parse(buttons[2].buttonParamsJson)).toMatchObject({ display_text: 'Call Us', phone_number: '+1234567890' })
            expect(JSON.parse(buttons[3].buttonParamsJson)).toMatchObject({ title: 'Pick One' })
        })

        test('generateUrlButtonMessage and generateQuickReplyButtons remain intact', () => {
            const urlMsg = generateUrlButtonMessage('Visit us', [
                { displayText: 'Site', url: 'https://example.com', merchantUrl: 'https://example.com' }
            ], { title: 'Links', footer: 'Footer' })
            expect(urlMsg.interactiveMessage.nativeFlowMessage.buttons[0].name).toBe('cta_url')
            expect(urlMsg.interactiveMessage.nativeFlowMessage.messageVersion).toBe(1)

            const qrMsg = generateQuickReplyButtons('Pick', [
                { displayText: 'Option A', id: 'opt_a' }
            ])
            expect(qrMsg.interactiveMessage.nativeFlowMessage.buttons[0].name).toBe('quick_reply')
            expect(qrMsg.interactiveMessage.nativeFlowMessage.messageVersion).toBe(1)
        })

        test('normalizeNativeFlowButton and normalizeNativeFlowMessage helpers work standalone', () => {
            const btn = normalizeNativeFlowButton({
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({ display_text: 'Copy', copy_code: 'XYZ' })
            }, 3)
            expect(JSON.parse(btn.buttonParamsJson)).toEqual({
                display_text: 'Copy',
                id: 'cta_copy_3',
                copy_code: 'XYZ'
            })

            const nf = normalizeNativeFlowMessage({
                buttons: [btn],
                messageParamsJson: ''
            })
            expect(nf.messageParamsJson).toBe('{}')
            expect(nf.messageVersion).toBe(1)
        })
    })
})
