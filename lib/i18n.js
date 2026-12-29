import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from '../locales/en.json'
import hi from '../locales/hi.json'
import mr from '../locales/mr.json'

export const supportedLanguages = ['en', 'hi', 'mr']
export const languageStorageKey = 'araj_uniforms_language'

const translationAliases = {
  'about.subtitle': 'about.description',
  'about.story.title': 'about.ourStory',
  'about.story.para1': 'about.storyText1',
  'about.story.para2': 'about.storyText2',
  'about.story.para3': 'about.storyText3',
  'about.story.yearsOfExcellence': 'about.yearsOfExcellence',
  'about.mission.title': 'about.missionValues',
  'about.mission.subtitle': 'about.missionDescription',
  'about.mission.qualityFirst': 'about.qualityFirst',
  'about.mission.qualityDesc': 'about.qualityFirstDescription',
  'about.mission.customerFocus': 'about.customerFocus',
  'about.mission.customerDesc': 'about.customerFocusDescription',
  'about.mission.communityDriven': 'about.communityDriven',
  'about.mission.communityDesc': 'about.communityDrivenDescription',
  'about.stats.partnerSchools': 'about.partnerSchools',
  'about.stats.happyStudents': 'about.happyStudents',
  'about.stats.uniformProducts': 'about.uniformProducts',
  'about.stats.yearsExperience': 'about.yearsExperience',
  'about.cta.title': 'about.readyToExperience',
  'about.cta.description': 'about.joinThousands',
  'about.cta.findSchool': 'about.findYourSchool',
  'about.cta.contactUs': 'about.contactUs',
  'cart.addressDetailed': 'cart.addressMoreDetail',
  'cart.addressMinLength': 'cart.addressTooShort',
  'cart.backHome': 'common.backToHome',
  'cart.class': 'schoolCard.class',
  'cart.cleared': 'cart.cartClearedSuccessfully',
  'cart.customerInfo': 'cart.customerInformation',
  'cart.emptyDescription': 'cart.cartEmptyDescription',
  'cart.emptyTitle': 'cart.cartEmpty',
  'cart.fillRequiredFields': 'cart.fillAllRequiredFields',
  'cart.gender': 'products.gender',
  'cart.hero.description': 'cart.description',
  'cart.hero.subtitle': 'cart.subtitle',
  'cart.hero.title': 'cart.title',
  'cart.nameLettersOnly': 'cart.nameOnlyLetters',
  'cart.nameMinLength': 'cart.nameTooShort',
  'cart.nameRequired': 'cart.fullNameRequired',
  'cart.orderFailed': 'cart.failedToCreateOrder',
  'cart.orderSuccess': 'cart.orderSentSuccessfully',
  'cart.placeOrder': 'cart.placeOrderWhatsApp',
  'cart.processing': 'cart.processingOrder',
  'cart.quantityMin': 'cart.quantityMustBeAtLeast1',
  'contact.messageFailed': 'contact.failedToSend',
  'contact.messageMinLength': 'contact.messageTooShort',
  'contact.messageSuccess': 'contact.messageSentSuccess',
  'contact.nameLettersOnly': 'contact.nameOnlyLetters',
  'contact.nameMinLength': 'contact.nameTooShort',
  'contact.send': 'contact.sendButton',
  'contact.sendAnother': 'contact.sendAnotherMessage',
  'contact.socialDescription': 'contact.stayConnected',
  'contact.subjectMinLength': 'contact.subjectTooShort',
  'contact.subtitle': 'contact.description',
  'contact.successDescription': 'contact.thankYouContacting',
  'contact.successTitle': 'contact.messageSentSuccessfully',
  'forgotPassword.backToHome': 'common.backToHome',
  'login.backToHome': 'common.backToHome',
  'register.backToHome': 'common.backToHome',
  'products.classLabel': 'products.class',
  'products.cta.browseBySchool': 'products.browseBySchool',
  'products.cta.contactSupport': 'products.contactSupport',
  'products.cta.customOrders': 'products.customOrders',
  'products.cta.description': 'products.contactTeam',
  'products.cta.expertHelp': 'products.expertHelp',
  'products.cta.fastDelivery': 'products.fastDelivery',
  'products.cta.quickShipping': 'products.quickShippingNationwide',
  'products.cta.specialRequests': 'products.specialRequestsAvailable',
  'products.cta.teamReady': 'products.teamReadyToAssist',
  'products.cta.title': 'products.cantFindWhatLooking',
  'products.genderLabel': 'products.gender',
  'products.hero.description': 'products.description',
  'products.hero.subtitle': 'products.subtitle',
  'products.hero.title': 'products.title',
  'products.loading': 'products.loadingProducts',
  'products.product': 'products.products',
  'products.schoolLabel': 'products.school',
  'products.searchLabel': 'products.search',
  'products.selectSchoolFirst': 'products.pleaseSelectSchool',
  'products.sortName': 'products.name',
  'products.sortPriceHigh': 'products.priceHighToLow',
  'products.sortPriceLow': 'products.priceLowToHigh',
  'products.stats.products': 'products.products',
  'products.stats.quality': 'home.stats.quality',
  'products.stats.schools': 'about.partnerSchools',
  'requestSchool.classesHelp': 'requestSchool.classesHint',
  'requestSchool.contactInfo.title': 'requestSchool.contactInformation',
  'requestSchool.contactName': 'requestSchool.contactPersonName',
  'requestSchool.hero.description': 'requestSchool.description',
  'requestSchool.hero.subtitle': 'requestSchool.subtitle',
  'requestSchool.hero.title': 'requestSchool.title',
  'requestSchool.infoBox.description': 'requestSchool.nextStepsDescription',
  'requestSchool.infoBox.title': 'requestSchool.whatHappensNext',
  'requestSchool.logoAlt': 'requestSchool.schoolLogo',
  'requestSchool.logoFailed': 'requestSchool.failedToUploadLogo',
  'requestSchool.logoSuccess': 'requestSchool.logoUploadedSuccessfully',
  'requestSchool.schoolInfo.description': 'requestSchool.provideSchoolDetails',
  'requestSchool.schoolInfo.title': 'requestSchool.schoolInformation',
  'requestSchool.submit': 'requestSchool.submitSchoolRequest',
  'requestSchool.submitAnother': 'requestSchool.submitAnotherRequest',
  'requestSchool.submitError': 'requestSchool.networkError',
  'requestSchool.submitFailed': 'requestSchool.failedToSubmit',
  'requestSchool.successDescription': 'requestSchool.thankYouInterest',
  'requestSchool.successTitle': 'requestSchool.requestSubmitted'
}

function withAliases(translations, additions) {
  const result = JSON.parse(JSON.stringify(translations))

  Object.entries(translationAliases).forEach(([targetPath, sourcePath]) => {
    const value = sourcePath.split('.').reduce((current, key) => current && current[key], result)
    if (value === undefined) return

    const targetParts = targetPath.split('.')
    const targetKey = targetParts.pop()
    const target = targetParts.reduce((current, key) => {
      if (!current[key]) current[key] = {}
      return current[key]
    }, result)
    target[targetKey] = value
  })

  Object.entries(additions).forEach(([targetPath, value]) => {
    const targetParts = targetPath.split('.')
    const targetKey = targetParts.pop()
    const target = targetParts.reduce((current, key) => {
      if (!current[key]) current[key] = {}
      return current[key]
    }, result)
    target[targetKey] = value
  })

  return result
}

const resources = {
  en: { translation: withAliases(en, {
    'cart.size': 'Size',
    'products.found': 'found',
    'products.product_one': 'product',
    'products.product_other': 'products'
  }) },
  hi: { translation: withAliases(hi, {
    'cart.size': 'आकार',
    'products.found': 'मिले',
    'products.product_one': 'उत्पाद',
    'products.product_other': 'उत्पाद'
  }) },
  mr: { translation: withAliases(mr, {
    'cart.size': 'आकार',
    'products.found': 'आढळले',
    'products.product_one': 'उत्पादन',
    'products.product_other': 'उत्पादने'
  }) }
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: supportedLanguages,
    interpolation: {
      escapeValue: false
    }
  })

export default i18n
