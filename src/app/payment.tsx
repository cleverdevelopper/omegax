import { Image, ImageSource } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';
import { MOCK_TRIPS, formatPriceMzn } from '@/constants/trips';

type PaymentTab = 'card' | 'mobile';
type MobileWalletId = 'mpesa' | 'emola' | 'mkesh';

interface WalletOption {
  id: MobileWalletId;
  label: string;
  subtitle: string;
}

const MOBILE_WALLETS: WalletOption[] = [
  {
    id: 'mpesa',
    label: 'M-Pesa',
    subtitle: 'Vodacom • Instantâneo',
  },
  {
    id: 'emola',
    label: 'e-Mola',
    subtitle: 'Movitel • Instantâneo',
  },
  {
    id: 'mkesh',
    label: 'mKesh',
    subtitle: 'Tmcel • Instantâneo',
  },
];

const SERVICE_FEE_MZN = 50;

function BackArrowIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M5 12L11 18M5 12L11 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function MastercardIcon() {
  return (
    <Svg width={26} height={18} viewBox="0 0 36 24" fill="none">
      <Circle cx="13" cy="12" r="8" fill="#EB001B" />
      <Circle cx="23" cy="12" r="8" fill="#F79E1B" fillOpacity={0.9} />
    </Svg>
  );
}

function UserFieldIcon({ color = '#94A3B8' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" fill={color} />
      <Path d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20" fill={color} />
    </Svg>
  );
}

function CalendarFieldIcon({ color = '#94A3B8' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5" width="18" height="16" rx="3" stroke={color} strokeWidth={1.8} />
      <Path d="M16 3V7M8 3V7M3 10H21" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function CardMiniIcon({ color = '#94A3B8' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5" width="18" height="14" rx="3" fill={color} fillOpacity={0.28} stroke={color} strokeWidth={1.6} />
      <Path d="M3 10H21" stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

function CheckMarkIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 13L9 17L19 7"
        stroke={color}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const WALLET_LOGOS: Record<MobileWalletId, ImageSource | number> = {
  mpesa: require('@/assets/images/payments/mpesa.png'),
  emola: require('@/assets/images/payments/emola.png'),
  mkesh: require('@/assets/images/payments/mkesh.png'),
};

function ConfettiIcon() {
  return (
    <Svg width={52} height={52} viewBox="0 0 64 64" fill="none">
      {/* Cone */}
      <Path d="M14 50L26 22L42 38L14 50Z" fill="#F43F5E" />
      <Path d="M18 41L29 30L34 35L18 41Z" fill="#FBBF24" />
      <Path d="M22 31L26 22L31 27L22 31Z" fill="#FB7185" />
      {/* Ribbons & Confetti */}
      <Path
        d="M34 18C37 14 42 15 44 11"
        stroke="#22C55E"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path
        d="M42 26C47 24 50 27 54 24"
        stroke="#3B82F6"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path
        d="M28 14C26 10 29 7 27 4"
        stroke="#F59E0B"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Circle cx="48" cy="16" r="2.5" fill="#A855F7" />
      <Circle cx="52" cy="34" r="2.5" fill="#F43F5E" />
      <Circle cx="36" cy="10" r="2" fill="#3B82F6" />
    </Svg>
  );
}

const BARCODE_WIDTHS = [
  3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 1, 4, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 2,
];

const BARCODE_BARS = (() => {
  let cursor = 0;
  const bars: { x: number; width: number }[] = [];
  BARCODE_WIDTHS.forEach((barW, idx) => {
    const x = cursor;
    cursor += barW + (idx % 2 === 0 ? 2 : 3);
    if (idx % 2 === 0) {
      bars.push({ x, width: barW * 1.4 });
    }
  });
  return bars;
})();

function ReceiptBarcode({ code }: { code: string }) {
  return (
    <View style={styles.barcodeContainer}>
      <Svg width={196} height={42} viewBox="0 0 196 42">
        {BARCODE_BARS.map((bar, idx) => (
          <Rect key={idx} x={bar.x} y={0} width={bar.width} height={42} fill="#0F172A" />
        ))}
      </Svg>
      <Text style={styles.barcodeText}>{code}</Text>
    </View>
  );
}

function WalletBrandIcon({ id }: { id: MobileWalletId }) {
  return (
    <View style={styles.brandBadge}>
      <Image source={WALLET_LOGOS[id]} style={styles.brandLogoImage} contentFit="cover" />
    </View>
  );
}

export default function PaymentScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const params = useLocalSearchParams<{
    tripId?: string;
    origin?: string;
    destination?: string;
    passengers?: string;
    departureDate?: string;
    seat?: string;
    passengerName?: string;
    idType?: string;
    idNumber?: string;
    passengerPhone?: string;
    emergencyName?: string;
    emergencyPhone?: string;
    boardingPoint?: string;
    boardingMode?: string;
  }>();

  const trip = MOCK_TRIPS.find((t) => t.id === params.tripId) ?? MOCK_TRIPS[0];
  const originRaw = params.origin || 'Maputo, Moçambique';
  const destinationRaw = params.destination || 'Beira, Moçambique';
  const passengersCount = Math.max(1, Number(params.passengers) || 1);
  const departureDateLabel = params.departureDate || 'Hoje';
  const seatDisplay = params.seat?.trim() || trip.defaultSeat;

  const [activeTab, setActiveTab] = useState<PaymentTab>('mobile');

  // Card state
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolderName, setCardHolderName] = useState(params.passengerName?.trim() || '');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [saveCard, setSaveCard] = useState(true);

  // Mobile wallet state
  const [selectedWallet, setSelectedWallet] = useState<MobileWalletId>('mpesa');
  const [walletPhone, setWalletPhone] = useState(
    params.passengerPhone?.trim() ? params.passengerPhone.trim() : '(+258) ',
  );

  const [paymentError, setPaymentError] = useState('');
  const [receiptModalVisible, setReceiptModalVisible] = useState(false);
  const [redirectSeconds, setRedirectSeconds] = useState(10);

  const ticketSubtotal = trip.priceMzn * passengersCount;
  const totalAmount = ticketSubtotal + SERVICE_FEE_MZN;

  const navigateToTicket = useCallback(() => {
    setReceiptModalVisible(false);
    router.push({
      pathname: '/bus-ticket',
      params: {
        tripId: trip.id,
        origin: originRaw,
        destination: destinationRaw,
        passengers: String(passengersCount),
        departureDate: departureDateLabel,
        seat: seatDisplay,
        passengerName: params.passengerName || '',
        idType: params.idType || '',
        idNumber: params.idNumber || '',
        passengerPhone: params.passengerPhone || '',
        emergencyName: params.emergencyName || '',
        emergencyPhone: params.emergencyPhone || '',
        boardingPoint: params.boardingPoint || '',
        boardingMode: params.boardingMode || 'terminal',
        paymentMethod: activeTab === 'card' ? 'card' : selectedWallet,
      },
    });
  }, [
    activeTab,
    departureDateLabel,
    destinationRaw,
    originRaw,
    params.boardingMode,
    params.boardingPoint,
    params.emergencyName,
    params.emergencyPhone,
    params.idNumber,
    params.idType,
    params.passengerName,
    params.passengerPhone,
    passengersCount,
    seatDisplay,
    selectedWallet,
    trip.id,
  ]);

  useEffect(() => {
    if (!receiptModalVisible) return undefined;

    const timer = setTimeout(() => {
      if (redirectSeconds <= 1) {
        navigateToTicket();
      } else {
        setRedirectSeconds((prev) => prev - 1);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [receiptModalVisible, redirectSeconds, navigateToTicket]);

  const handleCompletePayment = () => {
    if (activeTab === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 13) {
        setPaymentError('Por favor, informe um número de cartão válido.');
        return;
      }
      if (!cardHolderName.trim()) {
        setPaymentError('Por favor, informe o nome do titular do cartão.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setPaymentError('Informe a validade do cartão no formato MM/AA.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setPaymentError('Informe o código CVV de 3 dígitos.');
        return;
      }
    } else {
      const phoneDigits = walletPhone.replace(/\D/g, '');
      if (phoneDigits.length < 9 || phoneDigits === '258') {
        setPaymentError('Informe o número de telefone da carteira móvel.');
        return;
      }
    }

    setPaymentError('');
    setRedirectSeconds(10);
    setReceiptModalVisible(true);
  };

  return (
    <View style={styles.outerContainer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.innerContainer, { width: containerWidth, paddingTop: insets.top + 8 }]}>
        {/* Top Header */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/passenger-details')
            }
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}>
            <BackArrowIcon color="#0F172A" />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Pagamento</Text>
            <Text style={styles.headerSubtitle}>
              {trip.companyName} • Assento {seatDisplay}
            </Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}>
          {/* Segmented Switcher: Carteira Móvel vs Cartão */}
          <View style={styles.segmentedWrapper}>
            <Pressable
              onPress={() => {
                setActiveTab('mobile');
                setPaymentError('');
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'mobile' }}
              style={[styles.segmentBtn, activeTab === 'mobile' && styles.segmentBtnActive]}>
              <Text
                style={[styles.segmentText, activeTab === 'mobile' && styles.segmentTextActive]}>
                Carteira Móvel
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActiveTab('card');
                setPaymentError('');
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'card' }}
              style={[styles.segmentBtn, activeTab === 'card' && styles.segmentBtnActive]}>
              <Text
                style={[styles.segmentText, activeTab === 'card' && styles.segmentTextActive]}>
                Cartão
              </Text>
            </Pressable>
          </View>

          {activeTab === 'card' ? (
            /* Card Form matching reference */
            <View style={styles.cardForm}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Número do cartão</Text>
                <View style={styles.iconInputWrapper}>
                  <TextInput
                    value={cardNumber}
                    onChangeText={setCardNumber}
                    placeholder="2048 0348 3409 0348"
                    placeholderTextColor="#94A3B8"
                    keyboardType="number-pad"
                    maxLength={19}
                    style={styles.iconInput}
                  />
                  <MastercardIcon />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Nome do titular</Text>
                <View style={styles.iconInputWrapper}>
                  <TextInput
                    value={cardHolderName}
                    onChangeText={setCardHolderName}
                    placeholder="Ex: João Manuel Mucavel"
                    placeholderTextColor="#94A3B8"
                    style={styles.iconInput}
                  />
                  <UserFieldIcon />
                </View>
              </View>

              <View style={styles.cardSplitRow}>
                <View style={[styles.fieldGroup, styles.halfCol]}>
                  <Text style={styles.fieldLabel}>Validade</Text>
                  <View style={styles.iconInputWrapper}>
                    <TextInput
                      value={cardExpiry}
                      onChangeText={setCardExpiry}
                      placeholder="09/30"
                      placeholderTextColor="#94A3B8"
                      maxLength={5}
                      style={styles.iconInput}
                    />
                    <CalendarFieldIcon />
                  </View>
                </View>

                <View style={[styles.fieldGroup, styles.halfCol]}>
                  <Text style={styles.fieldLabel}>CVV (3 dígitos)</Text>
                  <View style={styles.iconInputWrapper}>
                    <TextInput
                      value={cardCvv}
                      onChangeText={setCardCvv}
                      placeholder="942"
                      placeholderTextColor="#94A3B8"
                      keyboardType="number-pad"
                      secureTextEntry
                      maxLength={4}
                      style={styles.iconInput}
                    />
                    <CardMiniIcon />
                  </View>
                </View>
              </View>

              <Pressable
                onPress={() => setSaveCard((prev) => !prev)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: saveCard }}
                style={styles.checkboxRow}>
                <View style={[styles.checkboxBox, saveCard && styles.checkboxBoxChecked]}>
                  {saveCard && <CheckMarkIcon color="#FFFFFF" />}
                </View>
                <Text style={styles.checkboxLabel}>Guardar cartão para futuras viagens</Text>
              </Pressable>
            </View>
          ) : (
            /* Mobile Wallets List: M-Pesa, e-Mola, mKesh */
            <View style={styles.mobileSection}>
              <Text style={styles.subSectionTitle}>Escolha a carteira móvel</Text>

              <View style={styles.methodsList}>
                {MOBILE_WALLETS.map((wallet) => {
                  const isSelected = selectedWallet === wallet.id;
                  return (
                    <View
                      key={wallet.id}
                      style={[
                        styles.walletAccordionCard,
                        isSelected && styles.walletAccordionCardSelected,
                      ]}>
                      <Pressable
                        onPress={() => {
                          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                          setSelectedWallet(wallet.id);
                          setPaymentError('');
                        }}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        style={({ pressed }) => [styles.methodHeaderRow, pressed && styles.pressed]}>
                        <View style={styles.methodLeft}>
                          <WalletBrandIcon id={wallet.id} />
                          <View style={styles.methodTexts}>
                            <Text style={styles.methodLabel}>{wallet.label}</Text>
                            <Text style={styles.methodSubtitle}>{wallet.subtitle}</Text>
                          </View>
                        </View>

                        <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                          {isSelected && <View style={styles.radioInner} />}
                        </View>
                      </Pressable>

                      {isSelected && (
                        <View style={styles.walletDropdownBody}>
                          <View style={styles.dropdownInfoList}>
                            <View style={styles.dropdownInfoRow}>
                              <Text style={styles.dropdownInfoLabel}>Valor:</Text>
                              <Text style={styles.dropdownInfoValue}>
                                {formatPriceMzn(totalAmount)}
                              </Text>
                            </View>
                            <View style={styles.dropdownInfoRow}>
                              <Text style={styles.dropdownInfoLabel}>Método:</Text>
                              <Text style={styles.dropdownInfoValue}>
                                Transferência {wallet.label}
                              </Text>
                            </View>
                            <View style={styles.dropdownInfoRow}>
                              <Text style={styles.dropdownInfoLabel}>Taxa de transação:</Text>
                              <Text style={styles.dropdownInfoValue}>Grátis 0 MZN</Text>
                            </View>
                            <View style={styles.dropdownInfoRow}>
                              <Text style={styles.dropdownInfoLabel}>Confirmação:</Text>
                              <Text style={styles.dropdownInfoValue}>Instantânea</Text>
                            </View>
                          </View>

                          <View style={styles.dropdownDivider} />

                          <Text style={styles.dropdownFieldLabel}>Número de telemóvel</Text>
                          <TextInput
                            value={walletPhone}
                            onChangeText={setWalletPhone}
                            placeholder="(+258) 84 000 0000"
                            placeholderTextColor="#94A3B8"
                            keyboardType="phone-pad"
                            style={styles.plainInput}
                          />
                          <Text style={styles.walletHint}>
                            Receberá uma notificação no telemóvel para confirmar o valor a pagar (
                            {formatPriceMzn(totalAmount)}) com o seu PIN.
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {paymentError ? <Text style={styles.errorText}>{paymentError}</Text> : null}
        </ScrollView>

        {/* Bottom Amount Summary Card */}
        <View style={[styles.amountCard, { paddingBottom: Math.max(insets.bottom, 18) }]}>
          <Text style={styles.amountTitle}>Valor</Text>

          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>
              Bilhete ({passengersCount} {passengersCount === 1 ? 'passageiro' : 'passageiros'})
            </Text>
            <Text style={styles.amountValue}>{formatPriceMzn(ticketSubtotal)}</Text>
          </View>

          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Taxa de serviço</Text>
            <Text style={styles.amountValue}>{formatPriceMzn(SERVICE_FEE_MZN)}</Text>
          </View>

          <View style={styles.amountDivider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatPriceMzn(totalAmount)}</Text>
          </View>

          <Pressable
            onPress={handleCompletePayment}
            accessibilityRole="button"
            accessibilityLabel="Confirmar pagamento"
            style={({ pressed }) => [styles.payButton, pressed && styles.buttonPressed]}>
            <Text style={styles.payButtonText}>Pagar {formatPriceMzn(totalAmount)}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* 10s Payment Success Receipt Modal */}
      <Modal
        visible={receiptModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {}}>
        <View style={styles.receiptBackdrop}>
          <View style={[styles.receiptCard, { width: Math.min(containerWidth - 40, 340) }]}>
            {/* Top Celebration */}
            <View style={styles.receiptTopSection}>
              <ConfettiIcon />
              <Text style={styles.receiptTitle}>Obrigado!</Text>
              <Text style={styles.receiptSubtitle}>
                O seu pagamento foi processado{'\n'}com sucesso.
              </Text>
            </View>

            {/* Perforated Divider with Side Notches */}
            <View style={styles.receiptPerforationRow}>
              <View style={styles.receiptNotchLeft} />
              <View style={styles.receiptDashWrapper}>
                <Svg width="100%" height={2}>
                  <Line
                    x1="0"
                    y1="1"
                    x2="100%"
                    y2="1"
                    stroke="#CBD5E1"
                    strokeWidth={1.5}
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                  />
                </Svg>
              </View>
              <View style={styles.receiptNotchRight} />
            </View>

            {/* Receipt Details */}
            <View style={styles.receiptBody}>
              <View style={styles.receiptInfoRow}>
                <View>
                  <Text style={styles.receiptMetaLabel}>ID DO BILHETE</Text>
                  <Text style={styles.receiptMetaValue}>0120077398910288</Text>
                </View>
                <View style={styles.receiptRightAlign}>
                  <Text style={styles.receiptMetaLabel}>VALOR</Text>
                  <Text style={styles.receiptMetaValue}>{formatPriceMzn(totalAmount)}</Text>
                </View>
              </View>

              <View style={styles.receiptDateBlock}>
                <Text style={styles.receiptMetaLabel}>DATA E HORA</Text>
                <Text style={styles.receiptMetaValue}>
                  {departureDateLabel.toUpperCase()} | {trip.departureTime}
                </Text>
              </View>

              {/* Selected Payment Method Box */}
              <View style={styles.receiptMethodBox}>
                {activeTab === 'card' ? (
                  <>
                    <MastercardIcon />
                    <View style={styles.receiptMethodTexts}>
                      <Text style={styles.receiptMethodTitle}>
                        Cartão terminado em {cardNumber.replace(/\D/g, '').slice(-4) || '0348'}
                      </Text>
                      <Text style={styles.receiptMethodSub}>Validade: {cardExpiry || '09/30'}</Text>
                    </View>
                  </>
                ) : (
                  <>
                    <WalletBrandIcon id={selectedWallet} />
                    <View style={styles.receiptMethodTexts}>
                      <Text style={styles.receiptMethodTitle}>
                        {MOBILE_WALLETS.find((w) => w.id === selectedWallet)?.label} •{' '}
                        {walletPhone.trim()}
                      </Text>
                      <Text style={styles.receiptMethodSub}>Pagamento confirmado</Text>
                    </View>
                  </>
                )}
              </View>
            </View>

            {/* Lower Dashed Line + Barcode */}
            <View style={styles.receiptBarcodeDivider}>
              <Svg width="100%" height={2}>
                <Line
                  x1="0"
                  y1="1"
                  x2="100%"
                  y2="1"
                  stroke="#E2E8F0"
                  strokeWidth={1.3}
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />
              </Svg>
            </View>

            <ReceiptBarcode code="400600890050002070013" />

            <Text style={styles.redirectCountdownText}>
              A abrir o seu bilhete em {redirectSeconds}s...
            </Text>

            {/* Scalloped Bottom Edge */}
            <View style={styles.scallopRow} pointerEvents="none">
              {Array.from({ length: 7 }).map((_, i) => (
                <View key={i} style={styles.scallopCutout} />
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#F4F6FB',
    alignItems: 'center',
  },
  innerContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  headerCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
  },
  headerSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  headerSpacer: {
    width: 42,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  segmentedWrapper: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  segmentBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#0F172A',
  },
  segmentText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#334155',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  cardForm: {
    gap: 16,
  },
  fieldGroup: {
    gap: 7,
  },
  fieldLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#0F172A',
  },
  iconInputWrapper: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  iconInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: '#0F172A',
    height: '100%',
  },
  cardSplitRow: {
    flexDirection: 'row',
    gap: 12,
  },
  halfCol: {
    flex: 1,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: '#4338CA',
    borderColor: '#4338CA',
  },
  checkboxLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: '#64748B',
  },
  mobileSection: {
    gap: 14,
  },
  subSectionTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#0F172A',
  },
  methodsList: {
    gap: 10,
  },
  walletAccordionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  walletAccordionCardSelected: {
    borderColor: '#4338CA',
  },
  methodHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10,
  },
  brandBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  brandLogoImage: {
    width: '100%',
    height: '100%',
  },
  methodTexts: {
    flex: 1,
  },
  methodLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#0F172A',
  },
  methodSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#4338CA',
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: '#4338CA',
  },
  walletDropdownBody: {
    backgroundColor: '#F4F6FA',
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
    gap: 8,
  },
  dropdownInfoList: {
    gap: 8,
  },
  dropdownInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownInfoLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  dropdownInfoValue: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: '#0F172A',
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 4,
  },
  dropdownFieldLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: '#334155',
  },
  plainInput: {
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: '#0F172A',
  },
  walletHint: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#DC2626',
    marginTop: 12,
    paddingHorizontal: 4,
  },
  amountCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 10,
  },
  amountTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
    marginBottom: 14,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  amountLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: '#64748B',
  },
  amountValue: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#4338CA',
  },
  amountDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 10,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  totalLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 16,
    color: '#0F172A',
  },
  totalValue: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: '#4338CA',
  },
  payButton: {
    backgroundColor: '#4338CA',
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.8,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  receiptBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  receiptCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    paddingTop: 26,
    paddingBottom: 22,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
    overflow: 'hidden',
  },
  receiptTopSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  receiptTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: '#0F172A',
    marginTop: 10,
    marginBottom: 6,
  },
  receiptSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
    textAlign: 'center',
  },
  receiptPerforationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
    marginBottom: 14,
  },
  receiptNotchLeft: {
    width: 12,
    height: 24,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
  },
  receiptDashWrapper: {
    flex: 1,
    height: 2,
    justifyContent: 'center',
    marginHorizontal: 10,
  },
  receiptNotchRight: {
    width: 12,
    height: 24,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
  },
  receiptBody: {
    paddingHorizontal: 20,
    gap: 14,
  },
  receiptInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  receiptRightAlign: {
    alignItems: 'flex-end',
  },
  receiptDateBlock: {
    gap: 2,
  },
  receiptMetaLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: '#94A3B8',
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  receiptMetaValue: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
  },
  receiptMethodBox: {
    backgroundColor: '#EEF2FF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  receiptMethodTexts: {
    flex: 1,
  },
  receiptMethodTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#0F172A',
  },
  receiptMethodSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  receiptBarcodeDivider: {
    marginVertical: 16,
  },
  barcodeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  barcodeText: {
    fontFamily: FontFamily.regular,
    fontSize: 9,
    color: '#475569',
    letterSpacing: 1,
  },
  redirectCountdownText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#4338CA',
    textAlign: 'center',
    marginTop: 12,
  },
  scallopRow: {
    position: 'absolute',
    bottom: -8,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scallopCutout: {
    width: 18,
    height: 16,
    borderRadius: 9,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
  },
});
