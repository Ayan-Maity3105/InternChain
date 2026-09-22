package com.internchain.blockchain;

import org.web3j.abi.FunctionEncoder;
import org.web3j.abi.TypeReference;
import org.web3j.abi.datatypes.Bool;
import org.web3j.abi.datatypes.Function;
import org.web3j.abi.datatypes.Type;
import org.web3j.abi.datatypes.Utf8String;
import org.web3j.crypto.Credentials;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.request.Transaction;
import org.web3j.protocol.core.methods.response.EthCall;
import org.web3j.protocol.core.methods.response.EthSendTransaction;
import org.web3j.protocol.core.methods.response.TransactionReceipt;
import org.web3j.tx.gas.ContractGasProvider;
import org.web3j.utils.Numeric;

import java.math.BigInteger;
import java.util.Collections;
import java.util.List;

public class CertificateRegistry {

    private final Web3j web3j;
    private final Credentials credentials;
    private final String contractAddress;
    private final ContractGasProvider gasProvider;

    public CertificateRegistry(String contractAddress, Web3j web3j, Credentials credentials, ContractGasProvider gasProvider) {
        this.contractAddress = contractAddress;
        this.web3j = web3j;
        this.credentials = credentials;
        this.gasProvider = gasProvider;
    }

    public String registerHash(String hash) throws Exception {
        Function function = new Function(
                "registerHash",
                List.of(new Utf8String(hash)),
                Collections.emptyList()
        );
        String encodedFunction = FunctionEncoder.encode(function);

        BigInteger nonce = web3j.ethGetTransactionCount(
                credentials.getAddress(), DefaultBlockParameterName.LATEST
        ).send().getTransactionCount();

        Transaction transaction = Transaction.createFunctionCallTransaction(
                credentials.getAddress(),
                nonce,
                gasProvider.getGasPrice(),
                gasProvider.getGasLimit(),
                contractAddress,
                encodedFunction
        );

        EthSendTransaction response = web3j.ethSendTransaction(transaction).send();

        if (response.hasError()) {
            throw new RuntimeException("Blockchain transaction failed: " + response.getError().getMessage());
        }

        String txHash = response.getTransactionHash();

        TransactionReceipt receipt = null;
        for (int i = 0; i < 20 && receipt == null; i++) {
            receipt = web3j.ethGetTransactionReceipt(txHash).send().getTransactionReceipt().orElse(null);
            if (receipt == null) Thread.sleep(500);
        }

        if (receipt == null) {
            throw new RuntimeException("Transaction receipt not received in time");
        }

        return txHash;
    }

    public boolean verifyHash(String hash) throws Exception {
        Function function = new Function(
                "verifyHash",
                List.of(new Utf8String(hash)),
                List.of(new TypeReference<Bool>() {})
        );
        String encodedFunction = FunctionEncoder.encode(function);

        EthCall response = web3j.ethCall(
                Transaction.createEthCallTransaction(credentials.getAddress(), contractAddress, encodedFunction),
                DefaultBlockParameterName.LATEST
        ).send();

        List<Type> results = org.web3j.abi.FunctionReturnDecoder.decode(
                response.getValue(), function.getOutputParameters()
        );

        return !results.isEmpty() && (Boolean) results.get(0).getValue();
    }
}