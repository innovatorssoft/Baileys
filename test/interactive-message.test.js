const {
    generateCopyCodeButton,
    generateCombinedButtons,
    generateUrlButtonMessage,
    generateQuickReplyButtons,
    generateNativeFlowMessage
} = require('../lib/Utils/interactive-message')
const { generateWAMessageContent, shouldIncludeBizBinaryNode } = require('../lib/Utils/messages')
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

// serialize + deserialize the same way sendMessage does before relaying
const roundTrip = (content) => {
    const decoded = proto.Message.decode(proto.Message.encode(content).finish())

    return proto.Message.toObject(decoded, { defaults: false, longs: String, bytes: String })
}

const getButtons = (content) => roundTrip(content).interactiveMessage.nativeFlowMessage.buttons

describe('cta_copy native flow payload', () => {
    test('generateCopyCodeButton emits a valid cta_copy native flow message', () => {
        const content = generateCopyCodeButton('Your OTP is:', '123456', '📋 Copy Code', { footer: 'Baileys' })
        const interactiveMessage = roundTrip(content).interactiveMessage

        expect(interactiveMessage.body.text).toBe('Your OTP is:')
        expect(interactiveMessage.footer.text).toBe('Baileys')

        const nativeFlowMessage = interactiveMessage.nativeFlowMessage
        expect(nativeFlowMessage.buttons).toHaveLength(1)
        expect(nativeFlowMessage.buttons[0].name).toBe('cta_copy')

        // messageParamsJson is parsed as JSON by WhatsApp - '' makes the whole
        // native flow unparseable and hides every button
        expect(nativeFlowMessage.messageParamsJson).toBe('{}')
        expect(() => JSON.parse(nativeFlowMessage.messageParamsJson)).not.toThrow()
        expect(nativeFlowMessage.messageVersion).toBe(1)

        const params = JSON.parse(nativeFlowMessage.buttons[0].buttonParamsJson)
        expect(params).toEqual({ display_text: '📋 Copy Code', copy_code: '123456' })
    })

    test('preserves special characters and multiline values verbatim', () => {
        const copyCode = 'A-B_1/2 & <x> "quoted" \'single\' 🎉'
        const displayText = 'Copy this\nmultiline "label" & more'

        const params = JSON.parse(getButtons(generateCopyCodeButton('body', copyCode, displayText))[0].buttonParamsJson)

        expect(params.copy_code).toBe(copyCode)
        expect(params.display_text).toBe(displayText)
    })

    test('coerces numeric copy codes to strings', () => {
        const params = JSON.parse(getButtons(generateCopyCodeButton('body', 987654))[0].buttonParamsJson)

        expect(params.copy_code).toBe('987654')
        expect(typeof params.copy_code).toBe('string')
    })

    test.each([undefined, null, ''])('rejects empty copy_code (%p)', (copyCode) => {
        expect(() => generateCopyCodeButton('body', copyCode)).toThrow(/copy_code/)

        let thrown
        try {
            generateCopyCodeButton('body', copyCode)
        } catch (error) {
            thrown = error
        }

        expect(thrown.output.statusCode).toBe(400)
    })

    test('defaults display_text when not supplied', () => {
        const params = JSON.parse(getButtons(generateCopyCodeButton('body', 'CODE'))[0].buttonParamsJson)

        expect(params.display_text).toBe('Copy Code')
    })

    test('keeps cta_copy intact through protobuf serialization', () => {
        const button = getButtons(generateCopyCodeButton('body', 'INNOVATORS_PRO_50', 'Copy Coupon'))[0]

        expect(JSON.parse(button.buttonParamsJson)).toEqual({
            display_text: 'Copy Coupon',
            copy_code: 'INNOVATORS_PRO_50'
        })
    })
})

describe('other helper generated native flow buttons', () => {
    test('quick_reply and cta_url still generate a parseable nativeFlowMessage', () => {
        const quickReply = roundTrip(generateQuickReplyButtons('body', [{ id: 'btn-1', displayText: 'Accept' }]))
            .interactiveMessage.nativeFlowMessage
        expect(quickReply.messageParamsJson).toBe('{}')
        expect(JSON.parse(quickReply.buttons[0].buttonParamsJson)).toEqual({ display_text: 'Accept', id: 'btn-1' })

        const url = roundTrip(generateUrlButtonMessage('body', [{ displayText: 'Open', url: 'https://example.com' }]))
            .interactiveMessage.nativeFlowMessage
        expect(url.messageParamsJson).toBe('{}')
        expect(url.buttons[0].name).toBe('cta_url')
        expect(JSON.parse(url.buttons[0].buttonParamsJson)).toEqual({ display_text: 'Open', url: 'https://example.com' })
    })

    test('generateCombinedButtons serializes copy, url, reply and call buttons', () => {
        const buttons = getButtons(generateCombinedButtons('Choose:', [
            { type: 'reply', displayText: 'Order', id: 'order' },
            { type: 'url', displayText: 'Website', url: 'https://example.com' },
            { type: 'call', displayText: 'Phone', phoneNumber: '+6281234567890' },
            { type: 'copy', displayText: 'Copy Promo', copyCode: 'PROMO2024' }
        ]))

        expect(buttons.map(button => button.name)).toEqual(['quick_reply', 'cta_url', 'cta_call', 'cta_copy'])
        expect(JSON.parse(buttons[3].buttonParamsJson)).toEqual({
            display_text: 'Copy Promo',
            copy_code: 'PROMO2024'
        })
    })

    test('generateCombinedButtons coerces numeric copy codes', () => {
        const buttons = getButtons(generateCombinedButtons('Choose:', [
            { type: 'copy', displayText: 'Copy OTP', copyCode: 123456 }
        ]))

        expect(JSON.parse(buttons[0].buttonParamsJson).copy_code).toBe('123456')
    })

    test('generateNativeFlowMessage accepts explicit messageParamsJson', () => {
        const content = generateNativeFlowMessage('body', [
            { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: 'Copy', copy_code: 'X' }) }
        ], { messageParamsJson: '{"limited_time_offer":{"text":"-10%"}}' })

        expect(roundTrip(content).interactiveMessage.nativeFlowMessage.messageParamsJson)
            .toBe('{"limited_time_offer":{"text":"-10%"}}')
    })
})

describe('cta_copy via sendMessage content helpers', () => {
    const options = { logger: testLogger }

    test('interactiveButtons cta_copy survives generateWAMessageContent', async () => {
        const content = await generateWAMessageContent({
            text: 'Copy your coupon',
            footer: 'Baileys',
            interactiveButtons: [{
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({ display_text: 'Copy Coupon', copy_code: 'INNOVATORS_PRO_50' })
            }]
        }, options)

        const nativeFlowMessage = roundTrip(content).interactiveMessage.nativeFlowMessage
        expect(nativeFlowMessage.messageParamsJson).toBe('{}')
        expect(nativeFlowMessage.buttons[0].name).toBe('cta_copy')
        expect(JSON.parse(nativeFlowMessage.buttons[0].buttonParamsJson)).toEqual({
            display_text: 'Copy Coupon',
            copy_code: 'INNOVATORS_PRO_50'
        })
    })

    test('nativeFlow shorthand copy buttons are converted to cta_copy', async () => {
        const content = await generateWAMessageContent({
            text: 'Copy your code',
            nativeFlow: [{ text: '📋 Copy', copy: 123456 }]
        }, options)

        const button = roundTrip(content).interactiveMessage.nativeFlowMessage.buttons[0]
        expect(button.name).toBe('cta_copy')
        expect(JSON.parse(button.buttonParamsJson)).toEqual({ display_text: '📋 Copy', copy_code: '123456' })
    })

    test('nativeFlow accepts the documented { buttons: [...] } shape', async () => {
        const content = await generateWAMessageContent({
            text: 'Copy your code',
            nativeFlow: { buttons: [{ text: '📋 Copy', copy: 'CODE-1' }] }
        }, options)

        const nativeFlowMessage = roundTrip(content).interactiveMessage.nativeFlowMessage
        expect(nativeFlowMessage.buttons).toHaveLength(1)
        expect(nativeFlowMessage.buttons[0].name).toBe('cta_copy')
    })

    test('shorthand copy with an empty copy_code is rejected', async () => {
        await expect(generateWAMessageContent({
            text: 'Copy your code',
            nativeFlow: [{ text: '📋 Copy', copy: '' }]
        }, options)).rejects.toThrow(/copy_code/)
    })

    test('cta_copy interactive messages request the biz relay node', async () => {
        const content = roundTrip(await generateWAMessageContent({
            text: 'Copy your code',
            interactiveButtons: [{
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({ display_text: 'Copy', copy_code: 'CODE' })
            }]
        }, options))

        expect(shouldIncludeBizBinaryNode(content)).toBe(true)

        const bizNode = getBizBinaryNode(content)
        expect(bizNode.tag).toBe('biz')
        expect(bizNode.content[0]).toEqual({
            tag: 'interactive',
            attrs: { type: 'native_flow', v: '1' },
            content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
        })
    })
})
