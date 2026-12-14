import { TEST_DATA } from './test-constants.js'
import { receiveMovementRequestSchema } from './receipt.js'
import { createMovementRequest } from '../test/utils/createMovementRequest.js'

describe('Receiver Validation', () => {
  const basePayload = createMovementRequest()

  const validate = (receiver, receipt) =>
    receiveMovementRequestSchema.validate({ ...basePayload, receiver, receipt })

  const createStandardReceipt = () => ({
    address: {
      fullAddress: '1 Receiver St, Town',
      postcode: 'TE1 1ST'
    }
  })

  it('accepts complete receiver info with UK postcode, email and phone', () => {
    const receiver = {
      siteName: 'Test Receiver',
      emailAddress: 'receiver@example.com',
      phoneNumber: '01234567890',
      authorisationNumber:
        TEST_DATA.AUTHORISATION_NUMBERS.VALID.ENGLAND_XX9999XX
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeUndefined()
  })

  it('accepts when no receiver tel/email are provided', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber: TEST_DATA.AUTHORISATION_NUMBERS.VALID.WALES_XX9999XX
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeUndefined()
  })

  it('rejects when authorisation number is undefined', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber: undefined
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe('"receiver.authorisationNumber" is required')
  })

  it('rejects when authorisation number is null', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber: null
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe(
      '"receiver.authorisationNumber" must be a string'
    )
  })

  it('rejects when authorisation number is an empty string', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber: ''
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe(
      '"receiver.authorisationNumber" is not allowed to be empty'
    )
  })

  it('rejects when any receiver properties provided but siteName missing', () => {
    const receiver = {
      address: { fullAddress: '1 Receiver St, Town', postcode: 'TE1 1ST' }
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe('"receiver.siteName" is required')
  })

  it('rejects incomplete receipt without address', () => {
    const receiver = {
      siteName: 'Test Receiver',
      emailAddress: 'receiver@example.com',
      phoneNumber: '01234567890',
      authorisationNumber: TEST_DATA.AUTHORISATION_NUMBERS.VALID.SCOTLAND_PPC_A
    }

    const receipt = {}

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe('"receipt.address" is required')
  })

  it('rejects incomplete receiver address without postcode', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber: TEST_DATA.AUTHORISATION_NUMBERS.VALID.WALES_EPR
    }

    const receipt = {
      address: { fullAddress: '1 Receiver St, Town' }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe('"receipt.address.postcode" is required')
  })

  it('rejects incomplete receiver address without fullAddress', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber: TEST_DATA.AUTHORISATION_NUMBERS.VALID.NI_WPPC
    }

    const receipt = {
      address: { postcode: 'TE1 1ST' }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe('"receipt.address.fullAddress" is required')
  })

  it('rejects invalid UK postcode', () => {
    const receiver = {
      siteName: 'Invalid Postcode Receiver',
      authorisationNumber:
        TEST_DATA.AUTHORISATION_NUMBERS.VALID.ENGLAND_EAWML_6_DIGITS
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'INVALID'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe(
      '"receipt.address.postcode" must be in valid UK format'
    )
  })

  it('rejects valid Ireland Eircode', () => {
    const receiver = {
      siteName: 'Invalid Eircode Receiver',
      authorisationNumber:
        TEST_DATA.AUTHORISATION_NUMBERS.VALID.ENGLAND_WML_6_DIGITS
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Dublin',
        postcode: 'P85 YH98'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe(
      '"receipt.address.postcode" must be in valid UK format'
    )
  })

  it('rejects invalid receiver email address', () => {
    const receiver = {
      siteName: 'Invalid Email Receiver',
      emailAddress: 'not-an-email',
      authorisationNumber: TEST_DATA.AUTHORISATION_NUMBERS.VALID.SCOTLAND_WML_L
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe('"receiver.emailAddress" must be a valid email')
  })

  it('accepts receiver with authorisation number and valid RPS numbers', () => {
    const receiver = {
      siteName: TEST_DATA.RECEIVER.SITE_NAME,
      authorisationNumber: TEST_DATA.AUTHORISATION_NUMBERS.COMPLEX,
      regulatoryPositionStatements: [123, 456]
    }

    const receipt = {
      address: TEST_DATA.ADDRESS.RECEIVER
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeUndefined()
  })

  it('rejects receiver with invalid RPS number format', () => {
    const receiver = {
      siteName: TEST_DATA.RECEIVER.SITE_NAME,
      authorisationNumber: TEST_DATA.AUTHORISATION_NUMBERS.COMPLEX,
      regulatoryPositionStatements: [TEST_DATA.RPS.INVALID.STRINGS[0]]
    }

    const receipt = {
      address: TEST_DATA.ADDRESS.RECEIVER
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toContain('must be a number')
  })

  it('rejects when an authorisation number is provided with an invalid format', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber: 1
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeDefined()
    expect(error.message).toBe(
      '"receiver.authorisationNumber" must be a string'
    )
  })

  it('accepts receiver with only regulatory position statements', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber: TEST_DATA.AUTHORISATION_NUMBERS.VALID.SCOTLAND_SEPA,
      regulatoryPositionStatements: [123, 456, 789]
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeUndefined()
  })

  it('accepts receiver with only authorisation number', () => {
    const receiver = {
      siteName: 'Test Receiver',
      authorisationNumber:
        TEST_DATA.AUTHORISATION_NUMBERS.VALID.ENGLAND_XX9999XX
    }

    const receipt = {
      address: {
        fullAddress: '1 Receiver St, Town',
        postcode: 'TE1 1ST'
      }
    }

    const { error } = validate(receiver, receipt)
    expect(error).toBeUndefined()
  })

  // Tests for DWT-578: Site Authorization Number Validation
  describe('Site Authorization Number Validation (DWT-578)', () => {
    // Test invalid formats from acceptance criteria
    describe.each([
      ['EAWML-10001', TEST_DATA.AUTHORISATION_NUMBERS.INVALID.EAWML_WITH_DASH],
      ['GMB383838X', TEST_DATA.AUTHORISATION_NUMBERS.INVALID.GMB_FORMAT],
      ['WEF1234567', TEST_DATA.AUTHORISATION_NUMBERS.INVALID.WEF_FORMAT],
      [
        'EAS/P/12345',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.SCOTLAND_EAS_5_DIGITS
      ],
      [
        'EAS/P/12345678',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.SCOTLAND_EAS_8_DIGITS
      ],
      [
        'EAS/P/1172829/99',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.SCOTLAND_EAS_WITH_SUFFIX
      ],
      [
        'EAS/R/1172829',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.SCOTLAND_EAS_CARRIER_PREFIX
      ],
      [
        'WML 07/61 LN/13/02/A',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_COMBINED_A_SHORT_NUMBERS
      ],
      [
        'WML 92/153 LN/34/556/CM/V2',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_COMBINED_CM_WITH_VERSION
      ],
      [
        'WML 92/173 LN/34/556/B',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_COMBINED_UNKNOWN_SUFFIX
      ]
    ])('rejects %s format', (formatExample, testDataValue) => {
      test(`invalidates ${formatExample}`, () => {
        const receiver = {
          siteName: 'Test Receiver',
          authorisationNumber: testDataValue
        }

        const { error } = validate(receiver, createStandardReceipt())
        expect(error).toBeDefined()
        expect(error.message).toBe(
          '"receiver.authorisationNumber" must be in a valid UK format'
        )
      })
    })

    // Test all valid formats comprehensively (England, Scotland, Wales, Northern Ireland)
    test.each(Object.values(TEST_DATA.AUTHORISATION_NUMBERS.VALID))(
      'accepts valid format: %s',
      (format) => {
        const receiver = {
          siteName: 'Test Receiver',
          authorisationNumber: format
        }

        const { error } = validate(receiver, createStandardReceipt())
        expect(error).toBeUndefined()
      }
    )

    // Test NI standalone formats are rejected (must be combined with WML reference)
    describe.each([
      ['WML 07/61', TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_WML_ALONE],
      [
        'WML 19/36/T',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_WML_TRANSFER_ALONE
      ],
      ['LN/13/02', TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_LN_ALONE],
      [
        'LN/13/02/M/V2',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_LN_WITH_SUFFIXES_ALONE
      ],
      [
        'LN/34/556/A',
        TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_LN_WITH_A_ALONE
      ],
      ['PAC/2014/WCL001', TEST_DATA.AUTHORISATION_NUMBERS.INVALID.NI_PAC_ALONE]
    ])('rejects NI standalone format: %s', (formatExample, testDataValue) => {
      test(`invalidates ${formatExample}`, () => {
        const receiver = {
          siteName: 'Test Receiver',
          authorisationNumber: testDataValue
        }

        const { error } = validate(receiver, createStandardReceipt())
        expect(error).toBeDefined()
        expect(error.message).toBe(
          '"receiver.authorisationNumber" must be in a valid UK format'
        )
      })
    })
  })
})
