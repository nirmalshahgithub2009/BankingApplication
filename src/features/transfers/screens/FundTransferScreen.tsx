import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AppStackScreenProps } from '@navigation/types';
import { createIdempotencyKey, initiateTransfer, type UUID } from '../api/transfers.api';

type FundTransferScreenProps = AppStackScreenProps<'FundTransfer'>;

const MAX_INR_AMOUNT = 10_00_000;
const MAX_REMARK_LENGTH = 140;

const FundTransferScreen: React.FC<FundTransferScreenProps> = ({ navigation }) => {
  const [beneficiaryId, setBeneficiaryId] = useState('');
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    beneficiaryId?: string;
    amount?: string;
    remarks?: string;
  }>({});
  const idempotencyKeyRef = useRef<UUID | null>(null);

  const validate = (): boolean => {
    const nextErrors: typeof errors = {};
    const trimmedBeneficiary = beneficiaryId.trim();

    if (!trimmedBeneficiary) {
      nextErrors.beneficiaryId = 'Enter a beneficiary ID.';
    }

    if (!amount.trim()) {
      nextErrors.amount = 'Enter an amount.';
    } else if (!/^\d+(?:\.\d{1,2})?$/.test(amount)) {
      nextErrors.amount = 'Use up to two decimal places.';
    } else {
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        nextErrors.amount = 'Amount must be greater than ₹0.';
      } else if (numericAmount > MAX_INR_AMOUNT) {
        nextErrors.amount = `Amount cannot exceed ₹${MAX_INR_AMOUNT.toLocaleString('en-IN')}.`;
      }
    }

    if (remarks.length > MAX_REMARK_LENGTH) {
      nextErrors.remarks = `Remarks cannot exceed ${MAX_REMARK_LENGTH} characters.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (isSubmitting || !validate()) {
      return;
    }

    setIsSubmitting(true);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createIdempotencyKey();
    }

    try {
      const response = await initiateTransfer(
        {
          beneficiaryId: beneficiaryId.trim(),
          amount: Number(amount),
          currency: 'INR',
          remarks: remarks.trim() || undefined,
        },
        idempotencyKeyRef.current
      );

      idempotencyKeyRef.current = null;
      Alert.alert('Transfer initiated', response.message || 'Your fund transfer has been queued.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert(
        'Transfer failed',
        error instanceof Error ? error.message : 'Unable to initiate the transfer.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const numericAmount = /^\d+(?:\.\d{1,2})?$/.test(amount) ? Number(amount) : 0;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.card}>
            <Text style={styles.title}>Fund Transfer</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Beneficiary ID</Text>
              <TextInput
                style={[styles.input, errors.beneficiaryId ? styles.inputError : null]}
                value={beneficiaryId}
                onChangeText={(value) => {
                  setBeneficiaryId(value);
                  setErrors((current) => ({ ...current, beneficiaryId: undefined }));
                }}
                placeholder="Enter beneficiary ID"
                placeholderTextColor="#999"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
              />
              {errors.beneficiaryId ? (
                <Text style={styles.error}>{errors.beneficiaryId}</Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Amount (INR)</Text>
              <View style={[styles.amountContainer, errors.amount ? styles.inputError : null]}>
                <Text style={styles.currency}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  value={amount}
                  onChangeText={(value) => {
                    const sanitized = value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1');
                    setAmount(sanitized);
                    setErrors((current) => ({ ...current, amount: undefined }));
                  }}
                  placeholder="0.00"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                  editable={!isSubmitting}
                />
              </View>
              {errors.amount ? <Text style={styles.error}>{errors.amount}</Text> : null}
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Remarks</Text>
                <Text style={styles.characterCount}>
                  {remarks.length}/{MAX_REMARK_LENGTH}
                </Text>
              </View>
              <TextInput
                style={[
                  styles.input,
                  styles.remarksInput,
                  errors.remarks ? styles.inputError : null,
                ]}
                value={remarks}
                onChangeText={(value) => {
                  setRemarks(value.slice(0, MAX_REMARK_LENGTH));
                  setErrors((current) => ({ ...current, remarks: undefined }));
                }}
                placeholder="Optional transfer note"
                placeholderTextColor="#999"
                multiline
                textAlignVertical="top"
                editable={!isSubmitting}
              />
              {errors.remarks ? <Text style={styles.error}>{errors.remarks}</Text> : null}
            </View>

            {numericAmount > 0 ? (
              <View style={styles.summary}>
                <Text style={styles.summaryLabel}>You are sending</Text>
                <Text style={styles.summaryAmount}>
                  ₹
                  {numericAmount.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.submitButton, isSubmitting ? styles.submitButtonDisabled : null]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Initiate Transfer</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => navigation.goBack()}
              disabled={isSubmitting}
              accessibilityRole="button"
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  keyboardAvoid: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 20 },
  title: { color: '#111827', fontSize: 22, fontWeight: '700', marginBottom: 24 },
  field: { marginBottom: 20 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: '#374151', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  characterCount: { color: '#9CA3AF', fontSize: 12, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    color: '#111827',
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  inputError: { borderColor: '#DC2626' },
  error: { color: '#DC2626', fontSize: 12, marginTop: 6 },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  currency: { color: '#2563EB', fontSize: 18, fontWeight: '700', paddingLeft: 12 },
  amountInput: {
    flex: 1,
    color: '#111827',
    fontSize: 16,
    paddingHorizontal: 8,
    paddingVertical: 11,
  },
  remarksInput: { height: 88 },
  summary: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  summaryLabel: { color: '#64748B', fontSize: 13, marginBottom: 4 },
  summaryAmount: { color: '#1D4ED8', fontSize: 24, fontWeight: '700' },
  submitButton: {
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 8,
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: 12,
  },
  submitButtonDisabled: { opacity: 0.65 },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  cancelButton: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 12,
  },
  cancelText: { color: '#4B5563', fontSize: 16, fontWeight: '600' },
});

export default FundTransferScreen;
