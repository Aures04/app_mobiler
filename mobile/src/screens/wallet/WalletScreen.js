import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Card, Loading, Input } from '../../components';
import { getWallet, getTransactionHistory, clearError } from '../../redux/slices/walletSlice';
import { MOBILE_MONEY_OPERATORS } from '../../constants';
import theme from '../../theme';

const WalletScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const {
    balance,
    transactions,
    loading,
    error,
  } = useSelector((state) => state.wallet);

  const [showDepositForm, setShowDepositForm] = useState(false);
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    phoneNumber: '',
  });

  useEffect(() => {
    dispatch(getWallet());
    dispatch(getTransactionHistory());
  }, [dispatch]);

  const formatPrice = (price) => {
    return `${price.toLocaleString()} FCFA`;
  };

  const formatTransactionType = (type) => {
    const types = {
      deposit: 'Dépôt',
      withdrawal: 'Retrait',
      transfer: 'Transfert',
      payment: 'Paiement',
      refund: 'Remboursement',
      commission: 'Commission',
    };
    return types[type] || type;
  };

  const getTransactionIcon = (type) => {
    const icons = {
      deposit: 'add-circle-outline',
      withdrawal: 'remove-circle-outline',
      transfer: 'swap-horizontal-outline',
      payment: 'card-outline',
      refund: 'refresh-outline',
      commission: 'percent-outline',
    };
    return icons[type] || 'receipt-outline';
  };

  const getTransactionColor = (type) => {
    const colors = {
      deposit: theme.colors.success,
      withdrawal: theme.colors.error,
      transfer: theme.colors.info,
      payment: theme.colors.warning,
      refund: theme.colors.success,
      commission: theme.colors.textSecondary,
    };
    return colors[type] || theme.colors.textSecondary;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDeposit = () => {
    setShowDepositForm(true);
    setShowWithdrawForm(false);
  };

  const handleWithdraw = () => {
    setShowWithdrawForm(true);
    setShowDepositForm(false);
  };

  const handleOperatorSelect = (operator) => {
    setSelectedOperator(operator);
  };

  const handleFormSubmit = () => {
    if (!formData.amount || !formData.phoneNumber || !selectedOperator) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Erreur', 'Montant invalide');
      return;
    }

    const action = showDepositForm ? 'déposer' : 'retirer';
    Alert.alert(
      `Confirmation de ${action}`,
      `Voulez-vous ${action} ${formatPrice(amount)} via ${selectedOperator.toUpperCase()} ?`,
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Confirmer',
          onPress: () => {
            // sera implémenté avec le hook useWallet
            console.log(`${action}:`, { amount, phoneNumber: formData.phoneNumber, operator: selectedOperator });
            setShowDepositForm(false);
            setShowWithdrawForm(false);
            setFormData({ amount: '', phoneNumber: '' });
            setSelectedOperator('');
          },
        },
      ]
    );
  };

  const renderBalanceCard = () => {
    return (
      <Card style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <Text style={styles.balanceTitle}>Solde du portefeuille</Text>
          <TouchableOpacity style={styles.refreshButton}>
            <Ionicons
              name="refresh-outline"
              size={20}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.balanceAmount}>
          {formatPrice(balance)}
        </Text>
        
        <Text style={styles.balanceSubtitle}>
          Disponible pour vos achats
        </Text>

        <View style={styles.actionButtons}>
          <Button
            title="Déposer"
            onPress={handleDeposit}
            variant="outline"
            style={styles.actionButton}
          />
          <Button
            title="Retirer"
            onPress={handleWithdraw}
            variant="outline"
            style={styles.actionButton}
          />
        </View>
      </Card>
    );
  };

  const renderMobileMoneyForm = () => {
    if (!showDepositForm && !showWithdrawForm) return null;

    return (
      <Card style={styles.formCard}>
        <Text style={styles.formTitle}>
          {showDepositForm ? 'Dépôt Mobile Money' : 'Retrait Mobile Money'}
        </Text>

        <Input
          label="Montant (FCFA)"
          placeholder="10000"
          value={formData.amount}
          onChangeText={(value) => setFormData(prev => ({ ...prev, amount: value }))}
          leftIcon="cash-outline"
          keyboardType="numeric"
        />

        <Input
          label="Numéro de téléphone"
          placeholder="+225 07 00 00 00 00"
          value={formData.phoneNumber}
          onChangeText={(value) => setFormData(prev => ({ ...prev, phoneNumber: value }))}
          leftIcon="call-outline"
          keyboardType="phone-pad"
        />

        <Text style={styles.operatorLabel}>Opérateur Mobile Money:</Text>
        <View style={styles.operatorsContainer}>
          {Object.values(MOBILE_MONEY_OPERATORS).map((operator) => (
            <TouchableOpacity
              key={operator}
              style={[
                styles.operatorButton,
                selectedOperator === operator && styles.operatorButtonActive,
              ]}
              onPress={() => handleOperatorSelect(operator)}
            >
              <Text style={[
                styles.operatorText,
                selectedOperator === operator && styles.operatorTextActive,
              ]}>
                {operator.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.formActions}>
          <Button
            title="Annuler"
            onPress={() => {
              setShowDepositForm(false);
              setShowWithdrawForm(false);
              setFormData({ amount: '', phoneNumber: '' });
              setSelectedOperator('');
            }}
            variant="ghost"
            style={styles.formButton}
          />
          <Button
            title="Confirmer"
            onPress={handleFormSubmit}
            style={styles.formButton}
          />
        </View>
      </Card>
    );
  };

  const renderTransactionItem = ({ item }) => {
    return (
      <Card style={styles.transactionItem}>
        <View style={styles.transactionLeft}>
          <View style={[styles.transactionIcon, { backgroundColor: getTransactionColor(item.type) + '20' }]}>
            <Ionicons
              name={getTransactionIcon(item.type)}
              size={20}
              color={getTransactionColor(item.type)}
            />
          </View>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionType}>
              {formatTransactionType(item.type)}
            </Text>
            <Text style={styles.transactionDate}>
              {formatDate(item.createdAt)}
            </Text>
            {item.description && (
              <Text style={styles.transactionDescription}>
                {item.description}
              </Text>
            )}
          </View>
        </View>
        
        <View style={styles.transactionRight}>
          <Text style={[
            styles.transactionAmount,
            { color: item.type === 'deposit' || item.type === 'refund' ? theme.colors.success : theme.colors.error }
          ]}>
            {item.type === 'deposit' || item.type === 'refund' ? '+' : '-'}
            {formatPrice(item.amount)}
          </Text>
        </View>
      </Card>
    );
  };

  const renderTransactions = () => {
    return (
      <Card style={styles.transactionsCard}>
        <View style={styles.transactionsHeader}>
          <Text style={styles.transactionsTitle}>Historique des transactions</Text>
          <TouchableOpacity onPress={() => navigation.navigate('TransactionHistory')}>
            <Text style={styles.seeAllText}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        {transactions.length === 0 ? (
          <View style={styles.emptyTransactions}>
            <Ionicons
              name="receipt-outline"
              size={40}
              color={theme.colors.textLight}
            />
            <Text style={styles.emptyTransactionsText}>
              Aucune transaction
            </Text>
          </View>
        ) : (
          <FlatList
            data={transactions.slice(0, 5)}
            renderItem={renderTransactionItem}
            keyExtractor={(item) => item._id}
            showsVerticalScrollIndicator={false}
          />
        )}
      </Card>
    );
  };

  if (loading && balance === 0) {
    return <Loading text="Chargement du portefeuille..." overlay={false} />;
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderBalanceCard()}
      {renderMobileMoneyForm()}
      {renderTransactions()}

      {error && (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              dispatch(clearError());
              dispatch(getWallet());
            }}
          >
            <Text style={styles.retryText}>Réessayer</Text>
          </TouchableOpacity>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  balanceCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  balanceTitle: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textWhite,
    opacity: 0.8,
  },
  refreshButton: {
    padding: theme.spacing.xs,
  },
  balanceAmount: {
    fontSize: theme.typography.fontSize['4xl'],
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textWhite,
    marginBottom: theme.spacing.xs,
  },
  balanceSubtitle: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textWhite,
    opacity: 0.7,
    marginBottom: theme.spacing.xl,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: theme.colors.textWhite,
  },
  formCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  formTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  operatorLabel: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  operatorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  operatorButton: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  operatorButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  operatorText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  operatorTextActive: {
    color: theme.colors.textWhite,
  },
  formActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  formButton: {
    flex: 1,
  },
  transactionsCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  transactionsTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  seeAllText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  emptyTransactions: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emptyTransactionsText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionType: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  transactionDate: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  transactionDescription: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textLight,
    marginTop: theme.spacing.xs,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  errorCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.errorLight,
  },
  errorText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.error,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: theme.spacing.sm,
    alignSelf: 'center',
  },
  retryText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
});

export default WalletScreen;
